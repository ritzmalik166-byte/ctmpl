/**
 * GET /api/admin/applications  (admin only)
 * Query: status   = all | new | reviewing | shortlisted | rejected | hired
 *        position = a position (exact) or all
 *        q        = search name / email / phone / note
 *        page, limit (1–50, default 20)
 * Returns the applications (newest first, without the CV bytes), counts per
 * status, the positions applied for, and paging.
 */
import { connection, type NextRequest } from "next/server";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { escapeRegex, paging, toPublicApplication } from "@/lib/enquiry/admin";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/enquiry/rules";
import { ok, serverError } from "@/lib/http";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;

        const params = req.nextUrl.searchParams;
        const status = params.get("status") as ApplicationStatus | null;
        const position = (params.get("position") ?? "").trim().slice(0, 100);
        const q = (params.get("q") ?? "").trim().slice(0, 100);
        const { limit, page, skip } = paging(params);

        const scope: Record<string, unknown> = {};
        if (position && position !== "all") scope.position = position;
        if (q) {
            const rx = new RegExp(escapeRegex(q), "i");
            const digits = q.replace(/\D/g, "");
            scope.$or = [{ name: rx }, { email: rx }, { note: rx }, { position: rx }, ...(digits.length >= 3 ? [{ phone: new RegExp(escapeRegex(digits)) }] : [])];
        }
        const filter = { ...scope, ...(status && APPLICATION_STATUSES.includes(status) ? { status } : {}) };

        const [items, total, byStatus, positions] = await Promise.all([
            CareerApplication.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("handledBy", "name").lean(),
            CareerApplication.countDocuments(filter),
            CareerApplication.aggregate<{ _id: ApplicationStatus; n: number }>([{ $match: scope as Record<string, never> }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
            CareerApplication.distinct("position"),
        ]);

        const counts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, byStatus.find((b) => b._id === s)?.n ?? 0])) as Record<ApplicationStatus, number>;
        return ok({
            applications: items.map(toPublicApplication),
            counts: { all: Object.values(counts).reduce((a, b) => a + b, 0), ...counts },
            positions: (positions as string[]).sort(),
            pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
        });
    } catch (error) {
        return serverError("admin/applications:list", error);
    }
}
