/**
 * POST /api/careers/apply  (public, multipart/form-data)
 * Fields: name, country, phone, email, position, note, page, verification,
 *         website (honeypot), cv (the file)
 * Applicants from India, UAE, UK, Singapore and the USA only, proven by
 * `verification` (the token from /api/verify/check: SMS code for India,
 * email code for the others).
 * The CV must be a real PDF (checked by its bytes, not only its name) of at
 * most 5 MB. Rate-limited per sender: 3 an hour and 10 a day. Saves the
 * application (the PDF in its own private collection), then after the
 * response sends it to the RMW CRM (with a signed CV link) and emails the team
 * the details with the CV attached (ENQUIRY_NOTIFY_TO).
 * 201 { message }   400 { message, errors }   413 too large   429 { message, retryAfter }
 */
import path from "node:path";
import { after, connection, type NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { ResumeFile } from "@/database/schema/Resume.File.Schema";
import { fail, ok, serverError } from "@/lib/http";
import { ipHash, rateLimit, waitMessage } from "@/lib/enquiry/rateLimit";
import { LIMITS, RESUME_MAX_BYTES, RESUME_MAX_LABEL, checkResumeMeta, cleanApplication, formatPhone, getCountry, phoneFor, validateApplication, verifyTarget } from "@/lib/enquiry/rules";
import { syncApplicationToCrm } from "@/lib/enquiry/crmSync";
import { consumeVerification } from "@/lib/enquiry/verification";
import { sendEnquiryNotification } from "@/lib/services/mailer";
import { recordForm } from "@/lib/visits/ingest";

/** The CV plus the text fields and multipart overhead. */
const MAX_BODY_BYTES = RESUME_MAX_BYTES + 64 * 1024;

const clip = (value: FormDataEntryValue | null, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** "Vikram Sharma CV (final).pdf" → "Vikram-Sharma-CV-final.pdf" (only for display and downloads). */
function safeFileName(name: string): string {
    const base = path
        .basename(name, path.extname(name))
        .normalize("NFKD")
        .replace(/[^\w.-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80);
    return `${base || "cv"}.pdf`;
}

export async function POST(req: NextRequest) {
    await connection();
    try {
        const declared = Number(req.headers.get("content-length") ?? 0);
        if (declared > MAX_BODY_BYTES) return fail(`Your CV is too large. The limit is ${RESUME_MAX_LABEL}.`, 413, "FILE_TOO_LARGE", { errors: { cv: `The limit is ${RESUME_MAX_LABEL}.` } });
        if (!req.headers.get("content-type")?.includes("multipart/form-data")) return fail("Send the application as a form.", 400, "BAD_REQUEST");

        let form: FormData;
        try {
            form = await req.formData();
        } catch {
            return fail("We couldn't read the form. Please try again.", 400, "BAD_REQUEST");
        }

        if (clip(form.get("website"), 200)) return ok({ message: "Application received. Thank you!" }, 201);

        const sender = ipHash(req);
        const data = cleanApplication(Object.fromEntries(["name", "country", "phone", "email", "position", "note"].map((k) => [k, form.get(k)])));
        const errors = validateApplication(data);

        const file = form.get("cv");
        const cv = file instanceof File ? file : null;
        const metaError = checkResumeMeta(cv);
        if (metaError) errors.cv = metaError;
        if (Object.keys(errors).length) return fail("Please check the highlighted fields.", errors.cv && cv && cv.size > RESUME_MAX_BYTES ? 413 : 400, "VALIDATION", { errors });

        const buffer = Buffer.from(await cv!.arrayBuffer());
        if (buffer.length > RESUME_MAX_BYTES) return fail(`Your CV is too large. The limit is ${RESUME_MAX_LABEL}.`, 413, "FILE_TOO_LARGE", { errors: { cv: `The limit is ${RESUME_MAX_LABEL}.` } });
        // a real PDF starts with "%PDF-" (within its first bytes)
        if (!buffer.subarray(0, 1024).toString("latin1").includes("%PDF-")) {
            return fail("Please check the highlighted fields.", 415, "VALIDATION", { errors: { cv: "That file isn't a real PDF. Export your CV as PDF and try again." } });
        }

        const limit = await rateLimit("careers", sender, [
            { max: 3, windowSeconds: 60 * 60 },
            { max: 10, windowSeconds: 24 * 60 * 60 },
        ]);
        if (!limit.ok) {
            const res = fail(waitMessage(limit.retryAfter), 429, "RATE_LIMITED", { retryAfter: limit.retryAfter });
            res.headers.set("Retry-After", String(limit.retryAfter));
            return res;
        }

        const where = verifyTarget(data.country, data.phone, data.email);
        if ("error" in where) return fail("Please check the highlighted fields.", 400, "VALIDATION", { errors: where.error });
        if (!(await consumeVerification("career", where.target, form.get("verification")))) {
            return fail(where.channel === "sms" ? "Please verify your mobile number first." : "Please verify your email first.", 403, "NOT_VERIFIED");
        }
        const phone = phoneFor(data.country, data.phone)!;

        await connectDB();
        const fileName = safeFileName(cv!.name);
        const stored = await ResumeFile.create({ data: buffer, fileName, size: buffer.length });
        let application;
        try {
            application = await CareerApplication.create({
                ...data,
                phone,
                verifiedBy: where.channel,
                resume: { file: stored._id, fileName, size: buffer.length },
                page: clip(form.get("page"), LIMITS.page.max),
                ipHash: sender,
                userAgent: clip(req.headers.get("user-agent"), 300),
            });
        } catch (error) {
            await ResumeFile.deleteOne({ _id: stored._id }); // don't leave the file behind
            throw error;
        }

        const id = application._id.toString();
        after(() => recordForm(req, { label: "Career application", page: clip(form.get("page"), LIMITS.page.max), applicationId: id }));
        after(async () => {
            await syncApplicationToCrm(id).catch((error) => console.error("[careers] CRM sync failed:", error));
            await sendEnquiryNotification(
                `New application: ${data.name} for ${data.position}`,
                [
                    ["Name", data.name],
                    ["Position", data.position],
                    ["Country", getCountry(data.country)?.name ?? ""],
                    ["Phone", formatPhone(phone)],
                    ["Verified", where.channel === "sms" ? "Mobile (OTP)" : "Email (OTP)"],
                    ["Email", data.email],
                    ["Note", data.note],
                    ["CV", `${fileName} (${Math.round(buffer.length / 1024)} KB, attached)`],
                ],
                `/admin-dashboard/applications?open=${id}`,
                { filename: fileName, content: buffer },
            );
        });
        return ok({ message: "Application received. Thank you!" }, 201);
    } catch (error) {
        return serverError("careers:apply", error);
    }
}
