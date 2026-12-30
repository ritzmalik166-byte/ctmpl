/**
 * POST /api/enquiries  (public)
 * Body (JSON): { form, name, country, phone, email, service, message, page, sourceTitle, verification, website }
 *   form = meeting-room | blog-enquiry | menu-letter | newsletter (see lib/enquiry/rules)
 *   website = a honeypot field real visitors never see: filled in, it's a bot
 *             (answered "ok" so it learns nothing, and nothing is saved).
 * meeting-room (Contact us / home) takes senders from India, UAE, UK, Singapore and
 * the USA only, proven by `verification`: the token from /api/verify/check
 * (an SMS code for India, an email code for the others). The one-box phone
 * forms accept the same countries' numbers.
 * Validates every field (the same rules as the forms), then rate-limits each sender
 * (5 per 15 minutes and 20 a day; newsletter 5 per 15 minutes), saves the
 * enquiry, then (after the response) sends it to the RMW CRM and emails the
 * team (ENQUIRY_NOTIFY_TO).
 * 201 { message }   400 { message, errors: { field: message } }   429 { message, retryAfter }
 */
import { after, connection, type NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { Enquiry } from "@/database/schema/Enquiry.Tracker.Schema";
import { fail, ok, readJson, serverError } from "@/lib/http";
import { ipHash, rateLimit, waitMessage, type Limit } from "@/lib/enquiry/rateLimit";
import { CONTACT_FORMS, CONTACT_FORM_LABELS, LIMITS, SERVICE_OPTIONS, cleanContact, countryOfPhone, formatPhone, normalizePhone, phoneFor, validateContact, validateNewsletter, verifyTarget, type ContactForm } from "@/lib/enquiry/rules";
import { syncEnquiryToCrm } from "@/lib/enquiry/crmSync";
import { consumeVerification } from "@/lib/enquiry/verification";
import { sendEnquiryNotification } from "@/lib/services/mailer";
import { recordForm } from "@/lib/visits/ingest";

const MAX_BODY_BYTES = 16 * 1024;

const LIMITS_FOR: Record<"contact" | "newsletter", Limit[]> = {
    contact: [
        { max: 5, windowSeconds: 15 * 60 },
        { max: 20, windowSeconds: 24 * 60 * 60 },
    ],
    newsletter: [{ max: 5, windowSeconds: 15 * 60 }],
};

const clip = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
    await connection();
    try {
        if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return fail("That message is too long.", 413, "TOO_LARGE");
        const body = await readJson(req);
        if (!body) return fail("Send the form as JSON.", 400, "BAD_REQUEST");

        const form = body.form as ContactForm;
        if (!CONTACT_FORMS.includes(form)) return fail("Unknown form.", 400, "BAD_REQUEST");

        // the honeypot: a bot filled the hidden field
        if (clip(body.website, 200)) return ok({ message: "Thank you. We'll be in touch." }, 201);

        const sender = ipHash(req);
        const page = clip(body.page, LIMITS.page.max);
        const userAgent = clip(req.headers.get("user-agent"), 300);
        await connectDB();

        /* newsletter: just the email, once */
        if (form === "newsletter") {
            const email = clip(body.email, 300).toLowerCase();
            const errors = validateNewsletter(email);
            if (Object.keys(errors).length) return fail(errors.email, 400, "VALIDATION", { errors });
            const limit = await rateLimit("newsletter", sender, LIMITS_FOR.newsletter);
            if (!limit.ok) {
                const res = fail(waitMessage(limit.retryAfter), 429, "RATE_LIMITED", { retryAfter: limit.retryAfter });
                res.headers.set("Retry-After", String(limit.retryAfter));
                return res;
            }

            const already = await Enquiry.exists({ form: "newsletter", email });
            if (already) return ok({ message: "You're already on the list. The next note lands in your inbox." }, 200);
            await Enquiry.create({ form, email, page, ipHash: sender, userAgent });
            after(() => recordForm(req, { label: CONTACT_FORM_LABELS.newsletter, page }));
            after(() => sendEnquiryNotification(`New newsletter sign-up: ${email}`, [["Email", email], ["Page", page]], "/admin-dashboard/enquiries"));
            return ok({ message: "You're on the list." }, 201);
        }

        /* contact forms */
        const data = cleanContact(body);
        const errors = validateContact(form, data);
        if (Object.keys(errors).length) return fail("Please check the highlighted fields.", 400, "VALIDATION", { errors });
        const limit = await rateLimit("contact", sender, LIMITS_FOR.contact);
        if (!limit.ok) {
            const res = fail(waitMessage(limit.retryAfter), 429, "RATE_LIMITED", { retryAfter: limit.retryAfter });
            res.headers.set("Retry-After", String(limit.retryAfter));
            return res;
        }

        const verified = form === "meeting-room";
        const phone = verified ? phoneFor(data.country, data.phone)! : data.phone ? normalizePhone(data.phone)! : "";
        const country = verified ? data.country : phone ? (countryOfPhone(phone)?.code ?? "") : "";
        let verifiedBy: "sms" | "email" | null = null;
        if (verified) {
            const where = verifyTarget(data.country, data.phone, data.email);
            if ("error" in where) return fail("Please check the highlighted fields.", 400, "VALIDATION", { errors: where.error });
            if (!(await consumeVerification("contact", where.target, body.verification))) {
                return fail(where.channel === "sms" ? "Please verify your mobile number first." : "Please verify your email first.", 403, "NOT_VERIFIED");
            }
            verifiedBy = where.channel;
        }
        const sourceTitle = form === "blog-enquiry" ? clip(body.sourceTitle, 300) : "";
        const enquiry = await Enquiry.create({ form, name: data.name, country, phone, email: data.email, service: data.service, message: data.message, page, sourceTitle, verifiedBy, ipHash: sender, userAgent });
        const id = enquiry._id.toString();

        const service = SERVICE_OPTIONS.find((o) => o.value === data.service)?.label ?? "";
        after(() => recordForm(req, { label: CONTACT_FORM_LABELS[form], page, enquiryId: id }));
        after(async () => {
            await syncEnquiryToCrm(id).catch((error) => console.error("[enquiries] CRM sync failed:", error));
            await sendEnquiryNotification(
                `New enquiry (${CONTACT_FORM_LABELS[form]}) from ${data.name}`,
                [
                    ["Name", data.name],
                    ["Phone", phone ? formatPhone(phone) : ""],
                    ["Verified", verifiedBy === "sms" ? "Mobile (OTP)" : verifiedBy === "email" ? "Email (OTP)" : ""],
                    ["Email", data.email],
                    ["Needs help with", service],
                    ["Message", data.message],
                    ["Blog post", sourceTitle],
                    ["Page", page],
                ],
                `/admin-dashboard/enquiries?open=${id}`,
            );
        });
        return ok({ message: "Thank you. Your note is on our desk." }, 201);
    } catch (error) {
        return serverError("enquiries:create", error);
    }
}
