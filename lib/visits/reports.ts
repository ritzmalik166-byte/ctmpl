import "server-only";
import type { PipelineStage } from "mongoose";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { Enquiry } from "@/database/schema/Enquiry.Tracker.Schema";
import { VisitEvent, type VisitEventDoc } from "@/database/schema/Visit.Event.Schema";
import { VisitPerson } from "@/database/schema/Visit.Person.Schema";
import { VisitSession, type VisitSessionDoc } from "@/database/schema/Visit.Session.Schema";
import { paging } from "@/lib/enquiry/admin";
import type { ClicksResponse, JourneyResponse, NameCount, SummaryResponse, Totals, TrendPoint, Visitor, VisitRow, VisitsResponse } from "./types";

/** Every date here is a day in India, whatever the server's own time zone. */
const IST = "+05:30";
const IST_MS = 5.5 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MAX_DAYS = 400;

export type Range = { start: Date; end: Date; days: number; by: "hour" | "day" | "month"; internal: boolean };

const dayStart = (value: string | null) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00${IST}`) : NaN);

/** ?from=2026-12-01&to=2026-12-31 (both included) &by=day|month &team=1 (count signed-in staff too) */
export function readRange(params: URLSearchParams): Range | null {
    const start = dayStart(params.get("from"));
    const last = dayStart(params.get("to"));
    if (Number.isNaN(start) || Number.isNaN(last) || last < start) return null;
    const days = Math.round((last - start) / DAY_MS) + 1;
    if (days > MAX_DAYS) return null;
    const by = days === 1 ? "hour" : params.get("by") === "month" ? "month" : "day";
    return { start: new Date(start), end: new Date(last + DAY_MS), days, by, internal: params.get("team") === "1" };
}

const sessionsIn = (r: Range) => ({ startedAt: { $gte: r.start, $lt: r.end }, ...(r.internal ? {} : { internal: false }) });
const eventsIn = (r: Range) => ({ at: { $gte: r.start, $lt: r.end }, ...(r.internal ? {} : { internal: false }) });
const countOf = (kind: string) => ({ $sum: { $cond: [{ $eq: ["$kind", kind] }, 1, 0] } });

/* ---------------- summary ---------------- */

async function readTotals(r: Range): Promise<Totals> {
    const [[s], kinds, [c]] = await Promise.all([
        VisitSession.aggregate<{ visitors: number; visits: number; activeMs: number }>([
            { $match: sessionsIn(r) },
            { $group: { _id: "$visitorId", visits: { $sum: 1 }, activeMs: { $sum: "$activeMs" } } },
            { $group: { _id: null, visitors: { $sum: 1 }, visits: { $sum: "$visits" }, activeMs: { $sum: "$activeMs" } } },
        ]),
        VisitEvent.aggregate<{ _id: string; n: number }>([{ $match: { ...eventsIn(r), kind: { $in: ["page", "call", "whatsapp", "email", "form"] } } }, { $group: { _id: "$kind", n: { $sum: 1 } } }]),
        VisitEvent.aggregate<{ n: number }>([{ $match: { ...eventsIn(r), kind: { $in: ["call", "whatsapp"] } } }, { $group: { _id: "$visitorId" } }, { $count: "n" }]),
    ]);
    const n = (kind: string) => kinds.find((k) => k._id === kind)?.n ?? 0;
    return {
        visitors: s?.visitors ?? 0,
        visits: s?.visits ?? 0,
        pages: n("page"),
        avgVisitMs: s?.visits ? Math.round(s.activeMs / s.visits) : 0,
        calls: n("call"),
        whatsapps: n("whatsapp"),
        contacters: c?.n ?? 0,
        emails: n("email"),
        forms: n("form"),
    };
}

const FORMATS = { hour: "%H", day: "%Y-%m-%d", month: "%Y-%m" } as const;
const dayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });

/** Every hour / day / month of the range, so quiet ones show as zero. */
function emptyTrend(r: Range): TrendPoint[] {
    const zero = { visits: 0, calls: 0, whatsapps: 0 };
    if (r.by === "hour") {
        return Array.from({ length: 24 }, (_, h) => ({ key: String(h).padStart(2, "0"), label: `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`, ...zero }));
    }
    const points = new Map<string, TrendPoint>();
    for (let t = r.start.getTime(); t < r.end.getTime(); t += DAY_MS) {
        const day = new Date(t + IST_MS); // read with UTC getters / formatters
        const key = day.toISOString().slice(0, r.by === "month" ? 7 : 10);
        if (!points.has(key)) points.set(key, { key, label: (r.by === "month" ? monthLabel : dayLabel).format(day), ...zero });
    }
    return [...points.values()];
}

async function readTrend(r: Range): Promise<TrendPoint[]> {
    const bucket = (field: string) => ({ $dateToString: { date: field, format: FORMATS[r.by], timezone: IST } });
    const [visits, clicks] = await Promise.all([
        VisitSession.aggregate<{ _id: string; n: number }>([{ $match: sessionsIn(r) }, { $group: { _id: bucket("$startedAt"), n: { $sum: 1 } } }]),
        VisitEvent.aggregate<{ _id: string; calls: number; whatsapps: number }>([
            { $match: { ...eventsIn(r), kind: { $in: ["call", "whatsapp"] } } },
            { $group: { _id: bucket("$at"), calls: countOf("call"), whatsapps: countOf("whatsapp") } },
        ]),
    ]);
    const byKey = new Map(clicks.map((c) => [c._id, c]));
    const visitsByKey = new Map(visits.map((v) => [v._id, v.n]));
    return emptyTrend(r).map((p) => ({ ...p, visits: visitsByKey.get(p.key) ?? 0, calls: byKey.get(p.key)?.calls ?? 0, whatsapps: byKey.get(p.key)?.whatsapps ?? 0 }));
}

const top = (field: string, limit: number): PipelineStage.FacetPipelineStage[] => [{ $group: { _id: `$${field}`, n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: limit }];

export async function readSummary(r: Range): Promise<SummaryResponse> {
    const length = r.end.getTime() - r.start.getTime();
    const before: Range = { ...r, start: new Date(r.start.getTime() - length), end: r.start };
    const contact = { ...eventsIn(r), kind: { $in: ["call", "whatsapp"] } };

    const [totals, previous, trend, pages, places, numbers, [groups]] = await Promise.all([
        readTotals(r),
        readTotals(before),
        readTrend(r),
        VisitEvent.aggregate<SummaryResponse["pages"][number]>([
            { $match: { ...eventsIn(r), kind: { $in: ["page", "call", "whatsapp"] } } },
            // per page and visitor first, so visitors are counted without holding every id in one document
            { $group: { _id: { path: "$path", v: "$visitorId" }, views: countOf("page"), activeMs: { $sum: "$activeMs" }, depth: { $sum: "$depth" }, calls: countOf("call"), whatsapps: countOf("whatsapp") } },
            { $group: { _id: "$_id.path", visitors: { $sum: 1 }, views: { $sum: "$views" }, activeMs: { $sum: "$activeMs" }, depth: { $sum: "$depth" }, calls: { $sum: "$calls" }, whatsapps: { $sum: "$whatsapps" } } },
            { $sort: { views: -1, _id: 1 } },
            { $limit: 50 },
            {
                $project: {
                    _id: 0,
                    path: "$_id",
                    views: 1,
                    visitors: 1,
                    calls: 1,
                    whatsapps: 1,
                    avgMs: { $cond: ["$views", { $round: [{ $divide: ["$activeMs", { $max: ["$views", 1] }] }, 0] }, 0] },
                    depth: { $cond: ["$views", { $round: [{ $divide: ["$depth", { $max: ["$views", 1] }] }, 0] }, 0] },
                },
            },
        ]),
        VisitEvent.aggregate<SummaryResponse["places"][number]>([
            { $match: contact },
            { $group: { _id: { path: "$path", where: "$where" }, calls: countOf("call"), whatsapps: countOf("whatsapp"), n: { $sum: 1 } } },
            { $sort: { n: -1, "_id.path": 1 } },
            { $limit: 6 },
            { $project: { _id: 0, path: "$_id.path", where: "$_id.where", calls: 1, whatsapps: 1 } },
        ]),
        VisitEvent.aggregate<SummaryResponse["numbers"][number]>([
            { $match: contact },
            { $group: { _id: { kind: "$kind", target: "$target" }, count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 6 },
            { $project: { _id: 0, kind: "$_id.kind", target: "$_id.target", count: 1 } },
        ]),
        VisitSession.aggregate<Record<"sources" | "devices" | "locations", { _id: string; n: number }[]>>([
            { $match: sessionsIn(r) },
            { $facet: { sources: top("source", 8), devices: top("device", 3), locations: top("place", 8) } },
        ]),
    ]);
    const list = (rows: { _id: string; n: number }[] = []): NameCount[] => rows.map((x) => ({ name: x._id || "Unknown", count: x.n }));
    return { totals, previous, by: r.by, trend, pages, places, numbers, sources: list(groups?.sources), devices: list(groups?.devices), locations: list(groups?.locations) };
}

/* ---------------- who ---------------- */

/** Names of the visitors who have sent us a form; read from the enquiry, so a deleted one has no name. */
async function readVisitors(ids: string[]): Promise<(id: string) => Visitor> {
    const people = await VisitPerson.find({ _id: { $in: [...new Set(ids)] } }).lean();
    const [enquiries, applications] = await Promise.all([
        Enquiry.find({ _id: { $in: people.flatMap((p) => p.enquiryId ?? []) } }).select("name email").lean(),
        CareerApplication.find({ _id: { $in: people.flatMap((p) => p.applicationId ?? []) } }).select("name").lean(),
    ]);
    const known = new Map(
        people.map((p) => {
            const e = enquiries.find((x) => String(x._id) === String(p.enquiryId));
            const a = applications.find((x) => String(x._id) === String(p.applicationId));
            return [p._id, { id: p._id, name: e?.name || a?.name || e?.email || null, enquiryId: e ? String(e._id) : null, applicationId: a ? String(a._id) : null }];
        }),
    );
    return (id) => known.get(id) ?? { id, name: null, enquiryId: null, applicationId: null };
}

type SessionLean = VisitSessionDoc & { _id: string };
const toVisit = (s: SessionLean, visitor: Visitor): VisitRow => ({
    id: s._id,
    visitor,
    visitNo: s.visitNo,
    startedAt: s.startedAt.toISOString(),
    lastSeenAt: s.lastSeenAt.toISOString(),
    landing: s.landing,
    exit: s.exit,
    source: s.source,
    campaign: s.campaign,
    device: s.device,
    browser: s.browser,
    os: s.os,
    place: s.place,
    activeMs: s.activeMs,
    pages: s.pages,
    calls: s.calls,
    whatsapps: s.whatsapps,
    emails: s.emails,
    forms: s.forms,
});

const pagingOf = (page: number, limit: number, total: number) => ({ page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) });

/* ---------------- lists ---------------- */

/** Every call / WhatsApp click, newest first. ?type=call|whatsapp */
export async function readClicks(r: Range, params: URLSearchParams): Promise<ClicksResponse> {
    const { page, limit, skip } = paging(params);
    const type = params.get("type");
    const both = { ...eventsIn(r), kind: { $in: ["call" as const, "whatsapp" as const] } };
    const filter = type === "call" || type === "whatsapp" ? { ...eventsIn(r), kind: { $in: [type as "call" | "whatsapp"] } } : both;
    const [events, kinds] = await Promise.all([
        VisitEvent.find(filter).sort({ at: -1 }).skip(skip).limit(limit).lean(),
        VisitEvent.aggregate<{ _id: string; n: number }>([{ $match: both }, { $group: { _id: "$kind", n: { $sum: 1 } } }]),
    ]);
    const call = kinds.find((k) => k._id === "call")?.n ?? 0;
    const whatsapp = kinds.find((k) => k._id === "whatsapp")?.n ?? 0;

    const visitorIds = [...new Set(events.map((e) => e.visitorId))];
    const [who, sessions, perVisitor] = await Promise.all([
        readVisitors(visitorIds),
        VisitSession.find({ _id: { $in: events.map((e) => e.sessionId) } }).select("source device place").lean(),
        VisitEvent.aggregate<{ _id: string; calls: number; whatsapps: number }>([
            { $match: { ...both, visitorId: { $in: visitorIds } } },
            { $group: { _id: "$visitorId", calls: countOf("call"), whatsapps: countOf("whatsapp") } },
        ]),
    ]);
    const total = type === "call" ? call : type === "whatsapp" ? whatsapp : call + whatsapp;
    return {
        clicks: events.map((e) => {
            const s = sessions.find((x) => x._id === e.sessionId);
            const n = perVisitor.find((x) => x._id === e.visitorId);
            return {
                id: e._id,
                visitId: e.sessionId,
                visitor: who(e.visitorId),
                kind: e.kind as "call" | "whatsapp",
                at: e.at.toISOString(),
                path: e.path,
                where: e.where,
                label: e.label,
                target: e.target,
                source: s?.source ?? "",
                device: s?.device ?? "",
                place: s?.place ?? "",
                calls: n?.calls ?? 0,
                whatsapps: n?.whatsapps ?? 0,
            };
        }),
        counts: { all: call + whatsapp, call, whatsapp },
        pagination: pagingOf(page, limit, total),
    };
}

/** Visits, newest first. ?show=all|call|whatsapp|form */
export async function readVisits(r: Range, params: URLSearchParams): Promise<VisitsResponse> {
    const { page, limit, skip } = paging(params);
    const field = { call: "calls", whatsapp: "whatsapps", form: "forms" }[params.get("show") ?? ""];
    const filter = { ...sessionsIn(r), ...(field ? { [field]: { $gt: 0 } } : {}) };
    const [sessions, total] = await Promise.all([VisitSession.find(filter).sort({ startedAt: -1 }).skip(skip).limit(limit).lean(), VisitSession.countDocuments(filter)]);
    const who = await readVisitors(sessions.map((s) => s.visitorId));
    return { visits: sessions.map((s) => toVisit(s, who(s.visitorId))), pagination: pagingOf(page, limit, total) };
}

/** One visit step by step, and the same visitor's other visits. */
export async function readJourney(id: string): Promise<JourneyResponse | null> {
    const session = await VisitSession.findById(id).lean();
    if (!session) return null;
    const { visitorId } = session;
    const [events, others, [life], who] = await Promise.all([
        VisitEvent.find({ sessionId: id }).sort({ at: 1 }).limit(500).lean<(VisitEventDoc & { _id: string })[]>(),
        VisitSession.find({ visitorId, _id: { $ne: id } }).sort({ startedAt: -1 }).limit(10).lean(),
        VisitSession.aggregate<JourneyResponse["lifetime"]>([
            { $match: { visitorId } },
            { $group: { _id: null, visits: { $sum: 1 }, activeMs: { $sum: "$activeMs" }, calls: { $sum: "$calls" }, whatsapps: { $sum: "$whatsapps" } } },
            { $project: { _id: 0 } },
        ]),
        readVisitors([visitorId]),
    ]);
    const visitor = who(visitorId);
    return {
        visit: toVisit(session, visitor),
        steps: events.map((e) => ({ id: e._id, kind: e.kind, at: e.at.toISOString(), path: e.path, from: e.from, activeMs: e.activeMs, depth: e.depth, label: e.label, target: e.target, where: e.where })),
        others: others.map((s) => toVisit(s, visitor)),
        lifetime: life,
    };
}
