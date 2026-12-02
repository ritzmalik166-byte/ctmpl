import "server-only";
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { getTokenCheck } from "./session";
import { fail } from "@/lib/http";

export type StaffRole = "admin" | "editor";
export type StaffUser = { id: string; name: string; role: StaffRole };

type StaffCheck = { ok: true; user: StaffUser } | { ok: false; response: ReturnType<typeof fail> };

type Options = {
    /** Writing blogs/images: the account must also have a verified email AND number. */
    requireVerified?: boolean;
};

/**
 * Guard for dashboard API routes (admins and editors). Re-reads the user from
 * the database on every call, so deactivating someone takes effect at once.
 */
export async function requireStaff(req: NextRequest, { requireVerified = false }: Options = {}): Promise<StaffCheck> {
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
    const me = await User.findById(check.payload.sub).select("name role isActive emailVerified numberVerified").lean();
    if (!me) return { ok: false, response: fail("Please log in.", 401, "UNAUTHORIZED") };
    if (!me.isActive) {
        return { ok: false, response: fail("Your account is not active.", 403, "ACCOUNT_PENDING_APPROVAL") };
    }
    if (me.role !== "admin" && me.role !== "editor") {
        return { ok: false, response: fail("You don't have access to this.", 403, "FORBIDDEN") };
    }
    if (requireVerified && (!me.emailVerified || !me.numberVerified)) {
        return {
            ok: false,
            response: fail("Verify your email and mobile number before posting blogs.", 403, "AUTHOR_NOT_VERIFIED", {
                emailVerified: Boolean(me.emailVerified),
                numberVerified: Boolean(me.numberVerified),
            }),
        };
    }
    return { ok: true, user: { id: me._id.toString(), name: me.name, role: me.role } };
}
