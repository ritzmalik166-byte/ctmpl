import type { VisitKind } from "./shared";

/** What the analytics APIs answer with (server: reports.ts, dashboard: components/analytics). */

export type Totals = {
    visitors: number;
    visits: number;
    pages: number;
    avgVisitMs: number;
    calls: number;
    whatsapps: number;
    /** different visitors who clicked call or WhatsApp */
    contacters: number;
    emails: number;
    forms: number;
};
export type TrendPoint = { key: string; label: string; visits: number; calls: number; whatsapps: number };
export type PageRow = { path: string; views: number; visitors: number; avgMs: number; depth: number; calls: number; whatsapps: number };
export type PlaceRow = { path: string; where: string; calls: number; whatsapps: number };
export type NameCount = { name: string; count: number };

export type SummaryResponse = {
    totals: Totals;
    previous: Totals;
    by: "hour" | "day" | "month";
    trend: TrendPoint[];
    pages: PageRow[];
    places: PlaceRow[];
    numbers: { kind: "call" | "whatsapp"; target: string; count: number }[];
    sources: NameCount[];
    devices: NameCount[];
    locations: NameCount[];
};

export type Visitor = { id: string; name: string | null; enquiryId: string | null; applicationId: string | null };
export type Paging = { page: number; limit: number; total: number; pages: number };

export type ClickRow = {
    id: string;
    visitId: string;
    visitor: Visitor;
    kind: "call" | "whatsapp";
    at: string;
    path: string;
    where: string;
    label: string;
    target: string;
    source: string;
    device: string;
    place: string;
    /** this visitor's clicks in the chosen dates */
    calls: number;
    whatsapps: number;
};
export type ClicksResponse = { clicks: ClickRow[]; counts: { all: number; call: number; whatsapp: number }; pagination: Paging };

export type VisitRow = {
    id: string;
    visitor: Visitor;
    visitNo: number;
    startedAt: string;
    lastSeenAt: string;
    landing: string;
    exit: string;
    source: string;
    campaign: string;
    device: string;
    browser: string;
    os: string;
    place: string;
    activeMs: number;
    pages: number;
    calls: number;
    whatsapps: number;
    emails: number;
    forms: number;
};
export type VisitsResponse = { visits: VisitRow[]; pagination: Paging };

export type JourneyStep = { id: string; kind: VisitKind; at: string; path: string; from: string; activeMs: number; depth: number; label: string; target: string; where: string };
export type JourneyResponse = {
    visit: VisitRow;
    steps: JourneyStep[];
    others: VisitRow[];
    /** over every visit we still hold */
    lifetime: { visits: number; activeMs: number; calls: number; whatsapps: number };
};
