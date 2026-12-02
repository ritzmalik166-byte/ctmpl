import "server-only";
import { NextResponse } from "next/server";

export function ok<T extends object>(data: T, status = 200) {
    return NextResponse.json({ success: true, ...data }, { status });
}

export function fail(message: string, status = 400, code?: string, extra?: object) {
    return NextResponse.json({ success: false, message, ...(code ? { code } : {}), ...extra }, { status });
}

/** Parses a JSON body, returning null for missing / malformed JSON. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
    try {
        const body = await req.json();
        return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
    } catch {
        return null;
    }
}

export function serverError(scope: string, error: unknown) {
    console.error(`[${scope}]`, error);
    return fail("Something went wrong. Please try again.", 500, "SERVER_ERROR");
}
