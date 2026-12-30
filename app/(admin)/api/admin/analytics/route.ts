/**
 * GET /api/admin/analytics?from=2026-12-01&to=2026-12-31  (admin only)
 * Dates are days in India, both included. by = day | month; team = 1 also counts signed-in staff.
 * Returns the totals (and those of the period before), the trend, and the top pages, buttons and sources.
 */
import { connection, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { fail, ok, serverError } from "@/lib/http";
import { readSummary, readRange } from "@/lib/visits/reports";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const range = readRange(req.nextUrl.searchParams);
        if (!range) return fail("Choose a valid date range of up to 400 days.", 400, "BAD_RANGE");
        return ok(await readSummary(range));
    } catch (error) {
        return serverError("admin/analytics:summary", error);
    }
}
