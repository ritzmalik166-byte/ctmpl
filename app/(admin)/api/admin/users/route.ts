/**
 * GET /api/admin/users  (admin only)
 * Query: status = all | active | pending   (pending = isActive false)
 *        q      = search name / email / number
 *        page   = 1-based page   limit = 1–50 (default 20)
 * Returns the users (newest first), counts for every tab and pagination info.
 */
import { connection, type NextRequest } from "next/server";
import { User } from "@/database/schema/User.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { toPublicUser } from "@/lib/auth/user";
import { ok, serverError } from "@/lib/http";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req: NextRequest) {
    await connection(); // always at request time (outside try so Next's bail-out isn't swallowed)
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;

        const params = req.nextUrl.searchParams;
        const status = params.get("status");
        const q = (params.get("q") ?? "").trim().slice(0, 100);
        const limit = Math.min(Math.max(Number(params.get("limit")) || 20, 1), 50);
        const page = Math.max(Number(params.get("page")) || 1, 1);

        const filter: Record<string, unknown> = {};
        if (status === "active") filter.isActive = true;
        if (status === "pending") filter.isActive = false;
        if (q) {
            const rx = new RegExp(escapeRegex(q), "i");
            filter.$or = [{ name: rx }, { email: rx }, { number: rx }];
        }

        const [users, total, all, active, pending, admins] = await Promise.all([
            User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            User.countDocuments(filter),
            User.countDocuments({}),
            User.countDocuments({ isActive: true }),
            User.countDocuments({ isActive: false }),
            User.countDocuments({ role: "admin" }),
        ]);

        return ok({
            users: users.map(toPublicUser),
            counts: { all, active, pending, admins },
            pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
            currentUserId: guard.adminId,
        });
    } catch (error) {
        return serverError("admin/users:list", error);
    }
}
