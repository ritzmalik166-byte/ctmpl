import "server-only";
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { getTokenCheck } from "./session";
import { fail } from "@/lib/http";

type AdminCheck =
    | { ok: true; adminId: string }
    | { ok: false; response: ReturnType<typeof fail> };

/**
 * Guard for admin-only API routes. Always re-checks the database, so a
 * demoted or deactivated admin loses access immediately, whatever the token says.
 */
export async function requireAdmin(req: NextRequest): Promise<AdminCheck> {
    const check = await getTokenCheck(req);
    if (!check.ok) {
        return {
            ok: false,
            response:
                check.reason === "expired"
                    ? fail("Token expired. Please log in again.", 401, "TOKEN_EXPIRED")
                    : fail("Please log in.", 401, "UNAUTHORIZED"),
        };
    }
    if (!mongoose.isValidObjectId(check.payload.sub)) {
        return { ok: false, response: fail("Please log in.", 401, "UNAUTHORIZED") };
    }

    await connectDB();
    const me = await User.findById(check.payload.sub).select("role isActive").lean();
    if (!me || !me.isActive) {
        return { ok: false, response: fail("Your account is not active.", 403, "ACCOUNT_PENDING_APPROVAL") };
    }
    if (me.role !== "admin") {
        return { ok: false, response: fail("Only admins can do this.", 403, "FORBIDDEN") };
    }
    return { ok: true, adminId: me._id.toString() };
}
