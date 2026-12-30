/**
 * POST /api/visits  (public, sent by lib/visits/tracker.ts with sendBeacon)
 * Body (JSON): a WireBatch (lib/visits/shared): the visit's ids and its new events.
 * Always answers 204 straight away; the database work happens after the
 * response, so a visitor never waits for it. Bots and anything malformed are
 * dropped silently.
 */
import { after, connection, type NextRequest } from "next/server";
import { ipHash } from "@/lib/enquiry/rateLimit";
import { readJson } from "@/lib/http";
import { cleanBatch, saveBatch } from "@/lib/visits/ingest";
import { isBot } from "@/lib/visits/visitorInfo";

const MAX_BODY_BYTES = 48 * 1024;
const MAX_PER_MINUTE = 120; // per IP: offices share one

/** Counted in memory, not in MongoDB like the forms: this runs on every page and must stay cheap. */
const seen = new Map<string, number>();
let windowStart = 0;
function tooMany(id: string): boolean {
    const now = Date.now();
    if (now - windowStart > 60_000) {
        seen.clear();
        windowStart = now;
    }
    const count = (seen.get(id) ?? 0) + 1;
    seen.set(id, count);
    return count > MAX_PER_MINUTE;
}

export async function POST(req: NextRequest) {
    await connection();
    const done = new Response(null, { status: 204 });
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return done;
    if (req.headers.get("sec-fetch-site") === "cross-site") return done;
    if (isBot(req.headers.get("user-agent") ?? "") || tooMany(ipHash(req))) return done;

    const batch = cleanBatch(await readJson(req), req);
    if (batch) after(() => saveBatch(batch).catch((error) => console.error("[visits] not saved:", (error as Error).message)));
    return done;
}
