/**
 * GET /api/admin/enquiries  (admin only)
 * Query: form   = all | meeting-room | blog-enquiry | menu-letter | newsletter
 *        status = all | new | contacted | closed
 *        q      = search name / email / phone / message
 *        page, limit (1–50, default 20)
 * Returns the enquiries (newest first), counts for every status and form, and paging.
 */
import { connection, type NextRequest } from "next/server";
import { Enquiry } from "@/database/schema/Enquiry.Tracker.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { escapeRegex, paging, toPublicEnquiry } from "@/lib/enquiry/admin";
import { CONTACT_FORMS, ENQUIRY_STATUSES, type ContactForm, type EnquiryStatus } from "@/lib/enquiry/rules";
import { ok, serverError } from "@/lib/http";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;

        const params = req.nextUrl.searchParams;
        const form = params.get("form") as ContactForm | null;
        const status = params.get("status") as EnquiryStatus | null;
        const q = (params.get("q") ?? "").trim().slice(0, 100);
        const { limit, page, skip } = paging(params);

        // the form tab narrows everything below it (status counts included)
        const scope: Record<string, unknown> = {};
        if (form && CONTACT_FORMS.includes(form)) scope.form = form;
        if (q) {
            const rx = new RegExp(escapeRegex(q), "i");
            const digits = q.replace(/\D/g, "");
            scope.$or = [{ name: rx }, { email: rx }, { message: rx }, { sourceTitle: rx }, ...(digits.length >= 3 ? [{ phone: new RegExp(escapeRegex(digits)) }] : [])];
        }
        const filter = { ...scope, ...(status && ENQUIRY_STATUSES.includes(status) ? { status } : {}) };

        const [items, total, byStatus, byForm] = await Promise.all([
            Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("handledBy", "name").lean(),
            Enquiry.countDocuments(filter),
            Enquiry.aggregate<{ _id: EnquiryStatus; n: number }>([{ $match: scope as Record<string, never> }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
            Enquiry.aggregate<{ _id: ContactForm; n: number }>([
                { $match: (q ? { $or: scope.$or } : {}) as Record<string, never> },
                { $group: { _id: "$form", n: { $sum: 1 } } },
            ]),
        ]);

        const statusCounts = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, byStatus.find((b) => b._id === s)?.n ?? 0])) as Record<EnquiryStatus, number>;
        const formCounts = Object.fromEntries(CONTACT_FORMS.map((f) => [f, byForm.find((b) => b._id === f)?.n ?? 0])) as Record<ContactForm, number>;

        return ok({
            enquiries: items.map(toPublicEnquiry),
            counts: { all: Object.values(statusCounts).reduce((a, b) => a + b, 0), ...statusCounts },
            formCounts: { all: Object.values(formCounts).reduce((a, b) => a + b, 0), ...formCounts },
            pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
        });
    } catch (error) {
        return serverError("admin/enquiries:list", error);
    }
}
