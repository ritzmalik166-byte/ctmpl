import "server-only";
import { createHmac } from "node:crypto";

/**
 * Sends a lead to the RMW CRM (the CTMPL website integration).
 * POST CRM_LEADS_URL with `Authorization: Bearer CRM_API_KEY` and
 * `X-CRM-Signature: hex HMAC-SHA256 of the raw body with CRM_SIGNATURE_SECRET`.
 * `id` is the source lead id (the CRM files it as CTMPL-<id>; re-sending the
 * same id is flagged as a duplicate, not a second lead).
 */
export type CrmLead = {
    id: string;
    name: string;
    phone: string;
    email?: string;
    location?: string;
    interest?: string;
    message?: string;
    form_type: "website" | "career";
    form_name: string;
    resume_url?: string;
    landing_page?: string;
    page_name?: string;
    source?: string;
    medium?: string;
};

export type CrmResult = { ok: true; externalLeadId: string | null; eventId: number | null; duplicate: boolean } | { ok: false; error: string };

export const crmConfigured = () => !!(process.env.CRM_LEADS_URL && process.env.CRM_API_KEY);

export async function pushLeadToCrm(lead: CrmLead): Promise<CrmResult> {
    const { CRM_LEADS_URL, CRM_API_KEY, CRM_SIGNATURE_SECRET } = process.env;
    if (!CRM_LEADS_URL || !CRM_API_KEY) return { ok: false, error: "CRM is not configured (CRM_LEADS_URL / CRM_API_KEY)." };

    // drop empty fields
    const body = JSON.stringify(Object.fromEntries(Object.entries(lead).filter(([, v]) => v !== undefined && v !== "")));
    const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${CRM_API_KEY}` };
    if (CRM_SIGNATURE_SECRET) headers["X-CRM-Signature"] = createHmac("sha256", CRM_SIGNATURE_SECRET).update(body).digest("hex");

    try {
        const res = await fetch(CRM_LEADS_URL, { method: "POST", headers, body, cache: "no-store", signal: AbortSignal.timeout(12_000) });
        const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string; data?: { externalLeadId?: string; eventId?: number; duplicate?: boolean } };
        if (!res.ok || json.success === false) {
            const error = `${res.status} ${json.message ?? res.statusText}`.slice(0, 300);
            console.error("[crm] lead rejected:", error);
            return { ok: false, error };
        }
        return { ok: true, externalLeadId: json.data?.externalLeadId ?? null, eventId: json.data?.eventId ?? null, duplicate: !!json.data?.duplicate };
    } catch (error) {
        console.error("[crm] lead not sent:", (error as Error).message);
        return { ok: false, error: (error as Error).message.slice(0, 300) };
    }
}
