import "server-only";
import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { VisitEvent } from "@/database/schema/Visit.Event.Schema";
import { VisitPerson } from "@/database/schema/Visit.Person.Schema";
import { VisitSession } from "@/database/schema/Visit.Session.Schema";
import { AUTH_COOKIE_NAME } from "@/lib/auth/jwt";
import { VISIT_HEADER, type VisitKind } from "./shared";
import { readDevice, readPlace, readSource } from "./visitorInfo";

const ID = /^[a-f0-9]{20}$/;
const KINDS = ["page", "call", "whatsapp", "email", "link", "click"];
const MAX_EVENTS = 100;
const DAY_MS = 24 * 60 * 60 * 1000;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const number = (value: unknown, max: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(Math.round(value), 0), max) : 0);
const pathOf = (value: unknown) => {
    const path = text(value, 200).split(/[?#]/)[0];
    return path.startsWith("/") ? path : "/";
};

type CleanEvent = { _id: string; kind: VisitKind; at: Date; path: string; from: string; activeMs: number; depth: number; label: string; target: string; where: string };
export type CleanBatch = {
    visitorId: string;
    sessionId: string;
    internal: boolean;
    about: { source: string; campaign: string; device: "mobile" | "tablet" | "desktop"; os: string; browser: string; place: string };
    events: CleanEvent[];
};

/** Checks everything the browser sent; null when it isn't one of our batches. */
export function cleanBatch(body: Record<string, unknown> | null, req: NextRequest): CleanBatch | null {
    if (!body || !ID.test(String(body.v)) || !ID.test(String(body.s)) || !Array.isArray(body.e)) return null;
    const now = Date.now();
    const events = (body.e as Record<string, unknown>[])
        .slice(0, MAX_EVENTS)
        .filter((e) => e && typeof e === "object" && ID.test(String(e.i)) && KINDS.includes(String(e.k)))
        .map((e) => ({
            _id: String(e.i),
            kind: e.k as VisitKind,
            at: new Date(now - number(e.a, DAY_MS)),
            path: pathOf(e.p),
            from: e.f ? pathOf(e.f) : "",
            activeMs: number(e.d, DAY_MS),
            depth: number(e.s, 100),
            label: text(e.l, 80),
            target: text(e.h, 120),
            where: text(e.w, 60),
        }));
    if (!events.length) return null;
    return {
        visitorId: String(body.v),
        sessionId: String(body.s),
        internal: req.cookies.has(AUTH_COOKIE_NAME),
        about: {
            ...readSource(text(body.r, 120), text(body.q, 500)),
            ...readDevice(req.headers.get("user-agent") ?? "", body.t === 1),
            place: readPlace(req.headers, text(body.z, 60)),
        },
        events,
    };
}

/**
 * The live server doesn't build indexes on its own (see database/connection).
 * These collections grow with every visitor and rely on the expiry index, so
 * they are asked for once per server start; it does nothing when they exist.
 */
let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
    indexes ??= Promise.all([VisitSession.createIndexes(), VisitEvent.createIndexes(), VisitPerson.createIndexes()]).catch((error) => {
        indexes = null;
        console.error("[visits] indexes:", (error as Error).message);
    });
}

/** Works out a visit's totals again from its events: always right, however often a batch arrives. */
async function refreshTotals(sessionId: string) {
    const count = (kind: VisitKind) => ({ $sum: { $cond: [{ $eq: ["$kind", kind] }, 1, 0] } });
    const [t] = await VisitEvent.aggregate<Record<string, number | string | null>>([
        { $match: { sessionId } },
        { $sort: { at: 1 } },
        {
            $group: {
                _id: null,
                activeMs: { $sum: "$activeMs" },
                pages: count("page"),
                calls: count("call"),
                whatsapps: count("whatsapp"),
                emails: count("email"),
                forms: count("form"),
                exit: { $last: "$path" },
            },
        },
    ]);
    if (!t) return;
    const { exit, activeMs, pages, calls, whatsapps, emails, forms } = t;
    // $max: when two batches land together, the older count can't overwrite the newer one
    await VisitSession.updateOne({ _id: sessionId }, { $set: { exit: String(exit ?? "/") }, $max: { activeMs: Number(activeMs), pages: Number(pages), calls: Number(calls), whatsapps: Number(whatsapps), emails: Number(emails), forms: Number(forms) } });
}

const isDuplicate = (error: unknown) => (error as { code?: number }).code === 11000;

export async function saveBatch({ visitorId, sessionId, internal, about, events }: CleanBatch) {
    await connectDB();
    ensureIndexes();

    await VisitEvent.bulkWrite(
        events.map(({ _id, activeMs, depth, ...rest }) => ({
            updateOne: {
                filter: { _id, sessionId },
                update: { $setOnInsert: { ...rest, visitorId, internal }, $max: { activeMs, depth } },
                upsert: true,
            },
        })),
        { ordered: false },
    ).catch((error) => {
        if (!isDuplicate(error)) throw error;
    });

    const first = events.reduce((a, b) => (b.at < a.at ? b : a));
    const upsert = () =>
        VisitSession.updateOne(
            { _id: sessionId },
            {
                $setOnInsert: { visitorId, startedAt: first.at, landing: first.path, ...about },
                $max: { lastSeenAt: new Date() },
                ...(internal ? { $set: { internal: true } } : {}),
            },
            { upsert: true },
        );
    const saved = await upsert().catch((error) => {
        if (!isDuplicate(error)) throw error;
        return upsert(); // two first batches at once: the other one made it
    });
    if (saved.upsertedCount) {
        const visitNo = await VisitSession.countDocuments({ visitorId });
        if (visitNo > 1) await VisitSession.updateOne({ _id: sessionId }, { $set: { visitNo } });
    }
    await refreshTotals(sessionId);
}

/**
 * A form was accepted: adds it to the visit and remembers who the visitor is.
 * Never throws; an enquiry must not fail because of its statistics.
 */
export async function recordForm(req: NextRequest, form: { label: string; page: string; enquiryId?: string; applicationId?: string }) {
    try {
        const [visitorId, sessionId] = (req.headers.get(VISIT_HEADER) ?? "").split(".");
        if (!ID.test(visitorId) || !ID.test(sessionId ?? "")) return;
        await connectDB();
        await VisitEvent.create({ _id: randomBytes(10).toString("hex"), sessionId, visitorId, internal: req.cookies.has(AUTH_COOKIE_NAME), kind: "form", at: new Date(), path: pathOf(form.page), label: form.label });
        const link = { ...(form.enquiryId ? { enquiryId: form.enquiryId } : {}), ...(form.applicationId ? { applicationId: form.applicationId } : {}) };
        if (Object.keys(link).length) await VisitPerson.updateOne({ _id: visitorId }, { $set: { ...link, updatedAt: new Date() } }, { upsert: true });
        await refreshTotals(sessionId);
    } catch (error) {
        console.error("[visits] form not recorded:", (error as Error).message);
    }
}
