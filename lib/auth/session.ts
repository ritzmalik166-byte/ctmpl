import "server-only";
import type { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, TOKEN_MAX_AGE_SECONDS, checkAuthToken, type TokenCheck } from "./jwt";

export function setAuthCookie(res: NextResponse, token: string) {
    res.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true, // not readable from JS → safe from XSS token theft
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: TOKEN_MAX_AGE_SECONDS,
    });
}

export function clearAuthCookie(res: NextResponse) {
    res.cookies.set(AUTH_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}

/** Reads the token from an `Authorization: Bearer` header, falling back to the httpOnly cookie. */
export async function getTokenCheck(req: NextRequest): Promise<TokenCheck> {
    const header = req.headers.get("authorization");
    const bearer = header?.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : null;
    const token = bearer || req.cookies.get(AUTH_COOKIE_NAME)?.value;
    return checkAuthToken(token);
}
