/**
 * GET /api/auth/me  — Auto-login
 * Reads the JWT from the httpOnly cookie (or `Authorization: Bearer <token>`),
 * and returns the current user if the token is valid and the account is active.
 */
import type { NextRequest } from "next/server";
import { NextResponse, connection } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { clearAuthCookie, getTokenCheck } from "@/lib/auth/session";
import { PENDING_APPROVAL_MESSAGE, toPublicUser } from "@/lib/auth/user";
import { serverError } from "@/lib/http";

function unauthorized(message: string, status = 401, code = "UNAUTHORIZED") {
    const res = NextResponse.json({ success: false, message, code }, { status });
    clearAuthCookie(res);
    return res;
}

export async function GET(req: NextRequest) {
    // Always run at request time (cacheComponents would otherwise try to prerender this GET).
    // Must stay outside try/catch so Next's prerender bail-out isn't swallowed.
    await connection();
    try {
        const check = await getTokenCheck(req);
        if (!check.ok && check.reason === "expired") {
            return unauthorized("Token expired. Please log in again.", 401, "TOKEN_EXPIRED");
        }
        if (!check.ok || !mongoose.isValidObjectId(check.payload.sub)) {
            return unauthorized("Invalid session. Please log in again.", 401, "TOKEN_INVALID");
        }
        const payload = check.payload;

        await connectDB();
        const user = await User.findById(payload.sub).lean();
        if (!user) return unauthorized("Session expired. Please log in again.");

        // Admin may have deactivated the account after the token was issued.
        if (!user.isActive) {
            return unauthorized(PENDING_APPROVAL_MESSAGE, 403, "ACCOUNT_PENDING_APPROVAL");
        }

        return NextResponse.json(
            { success: true, user: toPublicUser(user) },
            { headers: { "Cache-Control": "no-store" } }
        );
    } catch (error) {
        return serverError("auth/me", error);
    }
}
