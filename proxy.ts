import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/jwt";

/**
 * Next.js 16 "proxy" (formerly middleware).
 *
 * /admin-dashboard/*:
 *   1. Read the token. Proxy runs on the server, so it can't see localStorage;
 *      the token lives in the httpOnly `ctm_auth` cookie set at login.
 *   2. No token                     → /login
 *   3. GET /api/auth/me with `Authorization: Bearer <token>`
 *        401 TOKEN_EXPIRED          → /login?reason=token_expired  ("Token expired, login again")
 *        200 and user.isActive      → allow the dashboard
 *        isActive false / any error → /login
 *
 * /login, /signup: a logged-in user is sent straight to the dashboard (auto login).
 */

const DASHBOARD = "/admin-dashboard";

function redirectToLogin(req: NextRequest, reason?: string) {
    const url = new URL("/login", req.url);
    if (reason) url.searchParams.set("reason", reason);
    url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    const res = NextResponse.redirect(url);
    res.cookies.delete(AUTH_COOKIE_NAME); // drop the bad / expired token
    return res;
}

type MeResult =
    | { status: "active" }
    | { status: "expired" | "inactive" | "invalid" | "error" };

async function checkSession(req: NextRequest, token: string): Promise<MeResult> {
    try {
        const res = await fetch(new URL("/api/auth/me", req.nextUrl.origin), {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(8_000),
        });
        const body = (await res.json().catch(() => null)) as
            | { success?: boolean; code?: string; user?: { isActive?: boolean } }
            | null;

        if (res.ok && body?.success && body.user?.isActive === true) return { status: "active" };
        if (body?.code === "TOKEN_EXPIRED") return { status: "expired" };
        if (body?.code === "ACCOUNT_PENDING_APPROVAL" || body?.user?.isActive === false) return { status: "inactive" };
        if (res.status === 401) return { status: "invalid" };
        return { status: "error" };
    } catch (error) {
        console.error("[proxy] session check failed:", (error as Error).message);
        return { status: "error" };
    }
}

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;

    if (pathname === DASHBOARD || pathname.startsWith(`${DASHBOARD}/`)) {
        if (!token) return redirectToLogin(req);

        const session = await checkSession(req, token);
        switch (session.status) {
            case "active":
                return NextResponse.next();
            case "expired":
                return redirectToLogin(req, "token_expired");
            case "inactive":
                return redirectToLogin(req, "pending_approval");
            default:
                return redirectToLogin(req, "session_invalid");
        }
    }

    // Auto login: already have a valid, active session → skip the login/signup pages.
    if ((pathname === "/login" || pathname === "/signup") && token) {
        const session = await checkSession(req, token);
        if (session.status === "active") return NextResponse.redirect(new URL(DASHBOARD, req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin-dashboard/:path*", "/login", "/signup"],
};
