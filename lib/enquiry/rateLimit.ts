import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { RateLimit } from "@/database/schema/Rate.Limit.Schema";

/**
 * The sender's IP as the proxy in front of the app reports it: the last entry
 * of x-forwarded-for (the one our own proxy added; entries before it come from
 * the visitor and can be made up to dodge the limits).
 */
export function clientIp(req: NextRequest): string {
    const forwarded = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
    return forwarded || req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** A salted hash of the IP: enough to count and to spot abuse, without keeping the address itself. */
export function ipHash(req: NextRequest): string {
    const salt = process.env.OTP_SECRET || process.env.JWT_SECRET || "ctm-enquiries";
    return createHash("sha256").update(`${salt}:${clientIp(req)}`).digest("hex").slice(0, 32);
}

export type Limit = { max: number; windowSeconds: number };
export type LimitResult = { ok: true } | { ok: false; retryAfter: number };

/**
 * Fixed-window rate limiting, shared across server instances through MongoDB.
 * Every rule must pass (e.g. 5 per 15 minutes AND 20 per day); each counts the
 * request. Returns how many seconds to wait when one is exceeded.
 */
export async function rateLimit(scope: string, id: string, limits: Limit[]): Promise<LimitResult> {
    await connectDB();
    const now = Date.now();
    let retryAfter = 0;
    for (const { max, windowSeconds } of limits) {
        const windowMs = windowSeconds * 1000;
        const windowStart = Math.floor(now / windowMs) * windowMs;
        const key = `${scope}:${windowSeconds}:${id}:${windowStart}`;
        const expiresAt = new Date(windowStart + windowMs);
        const bump = () => RateLimit.findOneAndUpdate({ key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt } }, { upsert: true, new: true }).lean();
        let doc;
        try {
            doc = await bump();
        } catch (error) {
            // two first requests at once: one upsert wins, the other hits the unique key; just count again
            if ((error as { code?: number }).code !== 11000) throw error;
            doc = await bump();
        }
        if (doc && doc.count > max) retryAfter = Math.max(retryAfter, Math.ceil((expiresAt.getTime() - now) / 1000));
    }
    return retryAfter > 0 ? { ok: false, retryAfter } : { ok: true };
}

/** "Too many tries. Please try again in 12 minutes." */
export function waitMessage(seconds: number): string {
    if (seconds < 90) return "Too many tries. Please wait a minute and try again.";
    const minutes = Math.ceil(seconds / 60);
    if (minutes < 90) return `Too many tries. Please try again in ${minutes} minutes.`;
    return `Too many tries. Please try again in ${Math.ceil(minutes / 60)} hours.`;
}
