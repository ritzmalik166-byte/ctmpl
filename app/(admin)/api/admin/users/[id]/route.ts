/**
 * PATCH  /api/admin/users/:id   Body: { isActive: boolean }  → activate / deactivate
 * DELETE /api/admin/users/:id                                 → delete the user
 * Admin only. An admin can't deactivate or delete themselves, and the last
 * active admin can't be removed.
 */
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { User } from "@/database/schema/User.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { toPublicUser } from "@/lib/auth/user";
import { fail, ok, readJson, serverError } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

async function isLastActiveAdmin(id: string) {
    const target = await User.findById(id).select("role isActive").lean();
    if (!target || target.role !== "admin" || !target.isActive) return false;
    return (await User.countDocuments({ role: "admin", isActive: true })) <= 1;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("User not found", 404, "NOT_FOUND");

        const body = await readJson(req);
        if (!body || typeof body.isActive !== "boolean") return fail("Send { isActive: true | false }");
        const isActive = body.isActive;

        if (id === guard.adminId && !isActive) {
            return fail("You can't deactivate your own account.", 409, "SELF_ACTION");
        }
        if (!isActive && (await isLastActiveAdmin(id))) {
            return fail("This is the last active admin. Activate another admin first.", 409, "LAST_ADMIN");
        }

        const user = await User.findByIdAndUpdate(id, { isActive }, { new: true }).lean();
        if (!user) return fail("User not found", 404, "NOT_FOUND");

        return ok({ message: isActive ? `${user.name} is now active` : `${user.name} has been deactivated`, user: toPublicUser(user) });
    } catch (error) {
        return serverError("admin/users:update", error);
    }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("User not found", 404, "NOT_FOUND");
        if (id === guard.adminId) return fail("You can't delete your own account.", 409, "SELF_ACTION");
        if (await isLastActiveAdmin(id)) {
            return fail("This is the last active admin and can't be deleted.", 409, "LAST_ADMIN");
        }

        const user = await User.findByIdAndDelete(id).lean();
        if (!user) return fail("User not found", 404, "NOT_FOUND");

        return ok({ message: `${user.name} has been deleted`, id });
    } catch (error) {
        return serverError("admin/users:delete", error);
    }
}
