import "server-only";
import { createHmac } from "node:crypto";
import { connectDB } from "@/database/connection";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { Enquiry } from "@/database/schema/Enquiry.Tracker.Schema";
import { crmConfigured, pushLeadToCrm, type CrmLead } from "@/lib/services/crm";
import { CONTACT_FORM_LABELS, SERVICE_OPTIONS, countryOfPhone, getCountry } from "./rules";

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
const secret = () => process.env.OTP_SECRET || process.env.JWT_SECRET || "ctm-cv-links";

/** The CRM keeps Indian numbers as 10 digits (as its earlier leads); others in full with + code. */
const crmPhone = (phone: string) => (phone.startsWith("+91") ? phone.slice(3) : phone);

/** A CV link the CRM can open without a dashboard login: signed, so only links we made work. */
export const cvSignature = (id: string) => createHmac("sha256", secret()).update(`cv:${id}`).digest("hex").slice(0, 40);
export const signedCvUrl = (id: string) => `${site()}/api/careers/cv/${id}?sig=${cvSignature(id)}`;

const pageUrl = (page: string) => (page && site() ? `${site()}${page.startsWith("/") ? page : `/${page}`}` : page || undefined);

async function record(model: "enquiry" | "application", id: string, result: Awaited<ReturnType<typeof pushLeadToCrm>> | null) {
    const Model = model === "enquiry" ? Enquiry : CareerApplication;
    const update = !result
        ? { "crm.status": "skipped", "crm.error": "CRM is not configured." }
        : result.ok
          ? { "crm.status": "sent", "crm.leadId": result.externalLeadId, "crm.error": null, "crm.sentAt": new Date() }
          : { "crm.status": "failed", "crm.error": result.error };
    await (Model as typeof Enquiry).updateOne({ _id: id }, { $set: update, $inc: { "crm.attempts": result ? 1 : 0 } });
    return update["crm.status"] as "sent" | "failed" | "skipped";
}

/** Sends a contact enquiry to the CRM and notes the outcome on it. Newsletter sign-ups don't go. */
export async function syncEnquiryToCrm(id: string) {
    await connectDB();
    const e = await Enquiry.findById(id).lean();
    if (!e || e.form === "newsletter") return "skipped";
    if (!crmConfigured()) return record("enquiry", id, null);
    const country = getCountry(e.country) ?? countryOfPhone(e.phone ?? "");
    const service = SERVICE_OPTIONS.find((o) => o.value === e.service)?.label;
    const lead: CrmLead = {
        id: `ENQ-${id}`,
        name: e.name ?? "",
        phone: crmPhone(e.phone ?? ""),
        email: e.email || undefined,
        location: country?.name,
        interest: service ?? CONTACT_FORM_LABELS[e.form],
        message: [e.message, e.sourceTitle && `(from the blog post "${e.sourceTitle}")`].filter(Boolean).join("\n") || undefined,
        form_type: "website",
        form_name: CONTACT_FORM_LABELS[e.form],
        landing_page: pageUrl(e.page ?? ""),
        page_name: e.sourceTitle || undefined,
        source: "website",
        medium: "organic",
    };
    return record("enquiry", id, await pushLeadToCrm(lead));
}

/** Sends a career application (with a link to the CV) to the CRM and notes the outcome. */
export async function syncApplicationToCrm(id: string) {
    await connectDB();
    const a = await CareerApplication.findById(id).lean();
    if (!a) return "skipped";
    if (!crmConfigured()) return record("application", id, null);
    const lead: CrmLead = {
        id: `CAREER-${id}`,
        name: a.name,
        phone: crmPhone(a.phone),
        email: a.email,
        location: getCountry(a.country)?.name,
        interest: `Career: ${a.position}`,
        message: a.note || undefined,
        form_type: "career",
        form_name: "Career application",
        resume_url: site() ? signedCvUrl(id) : undefined,
        landing_page: pageUrl(a.page ?? "/careers"),
        source: "website",
        medium: "organic",
    };
    return record("application", id, await pushLeadToCrm(lead));
}
