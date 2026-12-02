/** POST /api/auth/logout — clears the auth cookie. */
import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth/session";

export async function POST() {
    const res = NextResponse.json({ success: true, message: "Logged out" });
    clearAuthCookie(res);
    return res;
}
