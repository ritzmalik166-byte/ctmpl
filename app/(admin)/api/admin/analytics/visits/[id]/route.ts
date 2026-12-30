/** GET /api/admin/analytics/visits/:id  (admin only): one visit step by step, with the visitor's other visits. */
import { connection, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { fail, ok, serverError } from "@/lib/http";
import { readJourney } from "@/lib/visits/reports";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    await connection();
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const journey = await readJourney((await params).id);
        return journey ? ok(journey) : fail("That visit is no longer kept.", 404, "NOT_FOUND");
    } catch (error) {
        return serverError("admin/analytics:journey", error);
    }
}
