// Uses `jose` (Web Crypto) so it can run in both route handlers and proxy.ts.
// Must NOT import mongoose or any Node-only DB code.
import { SignJWT, errors, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "ctm_auth";
export const TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export type AuthTokenPayload = {
    sub: string; // user id
    role: "admin" | "editor";
};

function getJwtSecret(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("JWT_SECRET must be set to a random string of at least 32 characters");
    }
    return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: AuthTokenPayload): Promise<string> {
    return new SignJWT({ role: payload.role })
        .setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setSubject(payload.sub)
        .setIssuedAt()
        .setIssuer("ctmpl")
        .setAudience("ctmpl-dashboard")
        .setExpirationTime(`${TOKEN_MAX_AGE_SECONDS}s`)
        .sign(getJwtSecret());
}

export type TokenCheck =
    | { ok: true; payload: AuthTokenPayload }
    | { ok: false; reason: "missing" | "expired" | "invalid" };

/** Verifies a token and says WHY it failed (missing / expired / invalid). */
export async function checkAuthToken(token: string | undefined | null): Promise<TokenCheck> {
    if (!token) return { ok: false, reason: "missing" };
    try {
        const { payload } = await jwtVerify(token, getJwtSecret(), {
            algorithms: ["HS256"],
            issuer: "ctmpl",
            audience: "ctmpl-dashboard",
        });
        if (typeof payload.sub !== "string") return { ok: false, reason: "invalid" };
        const role = payload.role === "admin" ? "admin" : "editor";
        return { ok: true, payload: { sub: payload.sub, role } };
    } catch (error) {
        return { ok: false, reason: error instanceof errors.JWTExpired ? "expired" : "invalid" };
    }
}

/** Returns the payload, or null if the token is missing / invalid / expired. */
export async function verifyAuthToken(token: string | undefined | null): Promise<AuthTokenPayload | null> {
    const result = await checkAuthToken(token);
    return result.ok ? result.payload : null;
}
