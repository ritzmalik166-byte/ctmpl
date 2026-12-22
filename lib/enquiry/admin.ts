import "server-only";
import type { ApplicationDoc } from "@/database/schema/Career.Application.Schema";
import type { EnquiryDoc } from "@/database/schema/Enquiry.Tracker.Schema";
import { SERVICE_OPTIONS, countryOfPhone, getCountry } from "./rules";

type CrmInfo = { status?: string | null; leadId?: string | null; error?: string | null; attempts?: number | null; sentAt?: Date | null } | null | undefined;
const crmOf = (crm: CrmInfo) => ({ status: (crm?.status ?? "pending") as "pending" | "sent" | "failed" | "skipped", leadId: crm?.leadId ?? null, error: crm?.error ?? null, attempts: crm?.attempts ?? 0, sentAt: iso(crm?.sentAt) });
const countryName = (code: string | null | undefined, phone: string) => (getCountry(code) ?? countryOfPhone(phone))?.name ?? "";

type WithMeta = { _id: { toString(): string }; createdAt?: Date | null; updatedAt?: Date | null; handledBy?: unknown };

const iso = (d: Date | null | undefined) => (d ? new Date(d).toISOString() : null);
const handlerName = (h: unknown) => (h && typeof h === "object" && "name" in h ? String((h as { name: unknown }).name) : null);

export const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Paging from ?page & ?limit (limit 1–50, default 20). */
export function paging(params: URLSearchParams) {
    const limit = Math.min(Math.max(Number(params.get("limit")) || 20, 1), 50);
    const page = Math.max(Number(params.get("page")) || 1, 1);
    return { limit, page, skip: (page - 1) * limit };
}

/** An enquiry as the dashboard sees it. */
export function toPublicEnquiry(e: EnquiryDoc & WithMeta) {
    return {
        id: e._id.toString(),
        form: e.form,
        name: e.name ?? "",
        country: countryName(e.country, e.phone ?? ""),
        verifiedBy: e.verifiedBy ?? null,
        crm: crmOf(e.crm),
        phone: e.phone ?? "",
        email: e.email ?? "",
        service: e.service ?? "",
        serviceLabel: SERVICE_OPTIONS.find((o) => o.value === e.service)?.label ?? "",
        message: e.message ?? "",
        page: e.page ?? "",
        sourceTitle: e.sourceTitle ?? "",
        status: e.status,
        adminNote: e.adminNote ?? "",
        handledBy: handlerName(e.handledBy),
        createdAt: iso(e.createdAt),
        updatedAt: iso(e.updatedAt),
    };
}

/** A career application as the dashboard sees it (the CV as a link, never its bytes). */
export function toPublicApplication(a: ApplicationDoc & WithMeta) {
    const id = a._id.toString();
    return {
        id,
        name: a.name,
        country: countryName(a.country, a.phone),
        verifiedBy: a.verifiedBy ?? null,
        crm: crmOf(a.crm),
        phone: a.phone,
        email: a.email,
        position: a.position,
        note: a.note ?? "",
        resume: { fileName: a.resume?.fileName ?? "cv.pdf", size: a.resume?.size ?? 0, url: `/api/admin/applications/${id}/resume` },
        status: a.status,
        adminNote: a.adminNote ?? "",
        handledBy: handlerName(a.handledBy),
        createdAt: iso(a.createdAt),
        updatedAt: iso(a.updatedAt),
    };
}
