/**
 * GET /api/admin/analytics/visits?from&to  (admin only)
 * The visits, newest first. show = call | whatsapp | form (only visits with one); page, limit.
 */
import { connection, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { fail, ok, serverError } from "@/lib/http";
import { readVisits, readRange } from "@/lib/visits/reports";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const range = readRange(req.nextUrl.searchParams);
        if (!range) return fail("Choose a valid date range of up to 400 days.", 400, "BAD_RANGE");
        return ok(await readVisits(range, req.nextUrl.searchParams));
    } catch (error) {
        return serverError("admin/analytics:visits", error);
    }
}
