/**
 * GET /api/admin/analytics/clicks?from&to  (admin only)
 * Every call / WhatsApp click: who, when, from which page. type = call | whatsapp; page, limit.
 */
import { connection, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { fail, ok, serverError } from "@/lib/http";
import { readClicks, readRange } from "@/lib/visits/reports";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const range = readRange(req.nextUrl.searchParams);
        if (!range) return fail("Choose a valid date range of up to 400 days.", 400, "BAD_RANGE");
        return ok(await readClicks(range, req.nextUrl.searchParams));
    } catch (error) {
        return serverError("admin/analytics:clicks", error);
    }
}
