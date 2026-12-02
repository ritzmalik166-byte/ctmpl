/**
 * GET /api/admin/categories   (any active admin / editor)
 * Lightweight list for the blog editor's category and tag pickers.
 */
import { connection, type NextRequest } from "next/server";
import { Category } from "@/database/schema/Category.Schema";
import { requireStaff } from "@/lib/auth/requireStaff";
import { ok, serverError } from "@/lib/http";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireStaff(req);
        if (!guard.ok) return guard.response;

        const rows = await Category.find().select("name slug isActive").sort({ name: 1 }).limit(500).lean();
        const categories = rows.map((c: { _id: unknown; name: string; slug: string; isActive?: boolean }) => ({
            id: String(c._id),
            name: c.name,
            slug: c.slug,
            isActive: c.isActive !== false,
        }));
        return ok({ categories });
    } catch (error) {
        return serverError("admin/categories:list", error);
    }
}
