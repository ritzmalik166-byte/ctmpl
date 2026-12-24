"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import baseImg from "@/public/images/website/services/digital-marketing/marketer/base.webp";
import browImg from "@/public/images/website/services/digital-marketing/marketer/brow.webp";
import handFarImg from "@/public/images/website/services/digital-marketing/marketer/hand-far.webp";
import handNearImg from "@/public/images/website/services/digital-marketing/marketer/hand-near.webp";
import tipAImg from "@/public/images/website/services/digital-marketing/marketer/tip-a.webp";
import tipBImg from "@/public/images/website/services/digital-marketing/marketer/tip-b.webp";
import tipCImg from "@/public/images/website/services/digital-marketing/marketer/tip-c.webp";
import tipDImg from "@/public/images/website/services/digital-marketing/marketer/tip-d.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The growth desk ("digital marketing service.png", 1402 × 1122), cut into
 * layers in public/images/website/services/digital-marketing/marketer: the
 * base (both hands lifted off and the keyboard filled in under them, the near
 * brow painted out), the brow, each hand from the cuff, and four feathered
 * fingertips. Coordinates are the creative's own pixels.
 */
const STAGE = { w: 1402, h: 1122 };
type Box = { src: string; x: number; y: number; w: number; h: number };
const IMG = {
  brow: { src: browImg.src, x: 466, y: 216, w: 47, h: 23 },
  far: { src: handFarImg.src, x: 545, y: 698, w: 178, h: 97 },
  near: { src: handNearImg.src, x: 689, y: 751, w: 171, h: 117 },
} satisfies Record<string, Box>;
/** Each hand rocks on its wrist. */
const WRIST = { far: "552 752", near: "706 836" };
/** Fingertips: `hand` says which hand they belong to; each presses along (dx, dy). */
const TIPS = [
  { src: tipAImg.src, x: 693, y: 733, w: 30, h: 24, dx: 0.3, dy: 1, hand: "far" },
  { src: tipBImg.src, x: 667, y: 744, w: 21, h: 20, dx: 0.3, dy: 1, hand: "far" },
  { src: tipCImg.src, x: 829, y: 799, w: 31, h: 31, dx: 0.25, dy: 1, hand: "near" },
  { src: tipDImg.src, x: 803, y: 797, w: 31, h: 24, dx: 0.25, dy: 1, hand: "near" },
] as const;

/** The eye in profile: its opening, and the lid that slides down over it. */
const EYE = {
  open: "458,254.5 470,255 480,256 490,257 501,259 496,263.5 491,267.5 488,272.5 485,278 479,279 475.5,273.5 470.5,267.5 465.5,263 459,259",
  lid: "M452 226 H506 V262 Q480 296 456 262 Z",
  lash: "M458 261.5 Q480 293 501 261",
  lift: 30,
};

/** Coffee steam. */
const STEAM = [
  { x: 1128, d: "M0 0 C-12 -22 12 -42 0 -64 C-10 -84 8 -98 2 -114", w: 8 },
  { x: 1148, d: "M0 0 C10 -20 -10 -42 2 -62 C12 -80 -6 -96 0 -112", w: 7 },
  { x: 1168, d: "M0 0 C-9 -18 10 -36 0 -56 C-9 -74 7 -88 0 -102", w: 6 },
];
const STEAM_Y = 812;

/* ------------------------------------------------------------------ */
/* the laptop screen: a browser with the tools of the trade             */
/* ------------------------------------------------------------------ */

type Pt = readonly [number, number];
/** The display inside the bezel, as [top-left, top-right, bottom-right, bottom-left] (1px of overscan). */
const SCREEN = { w: 372, h: 270, quad: [[765, 418], [1171, 444], [1099, 765], [702, 710]] as const };

function quadMatrix(w: number, h: number, q: readonly [Pt, Pt, Pt, Pt]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const n = (v: number) => Math.round(v * 1e7) / 1e7;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n).join(",")})`;
}

/** Tab favicons, drawn small. */
const FAV: Record<string, ReactNode> = {
  ga: (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <rect x="8" y="1" width="3" height="10" rx="1.5" fill="#f9ab00" />
      <rect x="4.5" y="4.5" width="3" height="6.5" rx="1.5" fill="#e37400" />
      <circle cx="2.5" cy="9.5" r="1.5" fill="#e37400" />
    </svg>
  ),
  gsc: (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <rect width="12" height="12" rx="3" fill="#4285f4" />
      <circle cx="5.3" cy="5.3" r="2.6" fill="none" stroke="#fff" strokeWidth="1.4" />
      <path d="M7.2 7.2 9.6 9.6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  gads: (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <rect x="5.4" y="0.6" width="3.4" height="11" rx="1.7" fill="#4285f4" transform="rotate(-30 7.1 6.1)" />
      <rect x="3.2" y="0.6" width="3.4" height="11" rx="1.7" fill="#fbbc04" transform="rotate(30 4.9 6.1)" />
      <circle cx="2.4" cy="9.6" r="1.8" fill="#34a853" />
    </svg>
  ),
  meta: (
    <svg viewBox="0 0 14 8" width={12} height={8}>
      <path d="M3.5 1C1.8 1 1 3 1 4.3 1 5.8 1.8 7 3.2 7 5 7 6 4.6 7 3.2 8 1.8 8.8 1 10.2 1 12 1 13 2.8 13 4.3 13 5.8 12.2 7 10.8 7 9 7 8 4.6 7 3.2 6 1.8 5.1 1 3.5 1Z" fill="none" stroke="#0866ff" strokeWidth="1.6" />
    </svg>
  ),
  planner: (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <defs>
        <linearGradient id="dm-ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#feda75" />
          <stop offset="0.45" stopColor="#d62976" />
          <stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect width="12" height="12" rx="3.4" fill="url(#dm-ig)" />
      <rect x="2.6" y="2.6" width="6.8" height="6.8" rx="2.2" fill="none" stroke="#fff" strokeWidth="1.1" />
      <circle cx="6" cy="6" r="1.6" fill="none" stroke="#fff" strokeWidth="1.1" />
    </svg>
  ),
  wp: (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <circle cx="6" cy="6" r="6" fill="#21759b" />
      <text x="6" y="8.7" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="Georgia, serif">W</text>
    </svg>
  ),
};

const APPS = [
  { key: "ga", tab: "Analytics", url: "analytics.google.com/analytics/web/#/reports" },
  { key: "gsc", tab: "Search Console", url: "search.google.com/search-console/performance" },
  { key: "gads", tab: "Google Ads", url: "ads.google.com/aw/campaigns/new" },
  { key: "meta", tab: "Ads Manager", url: "adsmanager.facebook.com/adsmanager/manage/campaigns" },
  { key: "planner", tab: "Business Suite", url: "business.facebook.com/latest/content_calendar" },
  { key: "wp", tab: "WordPress", url: "ctm.co.in/wp-admin/post-new.php" },
] as const;

const CSS = `
.dm-s{position:absolute;inset:0;overflow:hidden;border-radius:7px;background:#fff;font-family:var(--font-inter),system-ui,sans-serif;color:#202124;font-size:8px;line-height:1.25}
.dm-s *{box-sizing:border-box}
.dm-tabs{position:absolute;left:0;right:0;top:0;height:22px;background:#dfe3e8;display:flex;align-items:flex-end;padding:0 4px;gap:1px}
.dm-tab{flex:1;min-width:0;height:18px;border-radius:6px 6px 0 0;display:flex;align-items:center;gap:3px;padding:0 5px;font-size:7px;color:#5f6368;white-space:nowrap;overflow:hidden}
.dm-tab span{overflow:hidden;text-overflow:ellipsis}
.dm-tab.on{background:#fff;color:#202124;font-weight:600}
.dm-bar{position:absolute;left:0;right:0;top:22px;height:20px;background:#fff;border-bottom:1px solid #e3e5e8;display:flex;align-items:center;padding:0 6px;gap:5px}
.dm-url{flex:1;height:14px;border-radius:7px;background:#f1f3f4;display:flex;align-items:center;padding:0 7px;font-size:7px;color:#5f6368;white-space:nowrap;overflow:hidden}
.dm-view{position:absolute;left:0;right:0;top:42px;bottom:0;visibility:hidden;opacity:0;overflow:hidden}
.dm-h{font-size:11px;font-weight:700;color:#202124}
.dm-sub{font-size:7px;color:#5f6368}
.dm-card{border:1px solid #e3e5e8;border-radius:7px;background:#fff}
.dm-big{font-size:22px;font-weight:700;letter-spacing:-.4px;color:#202124;line-height:1}
.dm-up{color:#188038;font-weight:700;font-size:7.5px}
.dm-btn{display:inline-flex;align-items:center;justify-content:center;height:18px;padding:0 9px;border-radius:9px;font-size:7.5px;font-weight:700;color:#fff;white-space:nowrap}
.dm-chip{display:inline-flex;align-items:center;height:15px;padding:0 6px;border-radius:8px;background:#e8f0fe;color:#1967d2;font-size:7px;font-weight:600;white-space:nowrap}
.dm-row{display:flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-top:1px solid #eceef1;font-size:7.5px;white-space:nowrap}
.dm-tog{width:16px;height:9px;border-radius:5px;background:#c8ccd2;position:relative;flex:none}
.dm-tog i{position:absolute;left:1px;top:1px;width:7px;height:7px;border-radius:50%;background:#fff;transition:none}
.dm-tog.on{background:#0866ff}
.dm-tog.on i{left:8px}
.dm-dot{width:5px;height:5px;border-radius:50%;display:inline-block;flex:none}
.dm-caret::after{content:"";display:inline-block;width:1px;height:1em;margin-left:1px;vertical-align:-.15em;background:#1a73e8}
.dm-toast{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:5px 10px;border-radius:6px;background:#1e1e1e;color:#fff;font-size:8px;font-weight:600;white-space:nowrap;opacity:0}
`;

/** A tile on the Search Console performance report. */
function GscTile({ label, value, color, hook }: { label: string; value: string; color: string; hook: string }) {
  return (
    <div style={{ flex: 1, background: color, borderRadius: 6, padding: "5px 7px", color: "#fff" }}>
      <div style={{ fontSize: 6.5, opacity: 0.9, whiteSpace: "nowrap" }}>{label}</div>
      <div {...{ [hook]: "" }} style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>
        {value}
      </div>
    </div>
  );
}

function Metric({ label, value, hook, note }: { label: string; value: string; hook: string; note?: string }) {
  return (
    <div className="dm-card" style={{ flex: 1, padding: "6px 8px" }}>
      <div className="dm-sub">{label}</div>
      <div {...{ [hook]: "" }} style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
        {value}
      </div>
      {note && <div className="dm-up">{note}</div>}
    </div>
  );
}

function Screen() {
  return (
    <div className="dm-s" data-screen>
      <style>{CSS}</style>
      <div className="dm-tabs">
        {APPS.map((a, i) => (
          <div key={a.key} className="dm-tab" data-tab={i}>
            {FAV[a.key]}
            <span>{a.tab}</span>
          </div>
        ))}
      </div>
      <div className="dm-bar">
        <span style={{ color: "#9aa0a6", fontSize: 9, letterSpacing: 2 }}>‹ › ↻</span>
        <div className="dm-url">
          <span style={{ marginRight: 4 }}>🔒</span>
          <span data-url>{APPS[0].url}</span>
        </div>
      </div>

      {/* 0 · Google Analytics: the reports snapshot */}
      <div className="dm-view" data-app={0} style={{ background: "#f8f9fa", padding: "8px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {FAV.ga}
          <span className="dm-h">Reports snapshot</span>
          <span className="dm-chip" style={{ marginLeft: "auto", background: "#fff", border: "1px solid #dadce0", color: "#3c4043" }}>
            Last 28 days
          </span>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 7 }}>
          <div className="dm-card" style={{ flex: 1.3, padding: "7px 9px" }}>
            <div className="dm-sub">Active users</div>
            <div className="dm-big" data-ga-users>0</div>
            <div className="dm-up">↑ 18.2%</div>
          </div>
          <div className="dm-card" style={{ flex: 1, padding: "7px 9px" }}>
            <div className="dm-sub">Key events</div>
            <div className="dm-big" data-ga-events>0</div>
            <div className="dm-up">↑ 31.4%</div>
          </div>
          <div className="dm-card" style={{ flex: 1, padding: "7px 9px", position: "relative" }}>
            <div className="dm-sub">Users in last 30 min</div>
            <div className="dm-big" data-ga-live style={{ color: "#1a73e8" }}>
              0
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 1.5, height: 12, marginTop: 3 }}>
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} data-ga-bar style={{ flex: 1, background: "#1a73e8", height: "40%", borderRadius: 1 }} />
              ))}
            </div>
          </div>
        </div>
        <div className="dm-card" style={{ marginTop: 6, padding: "6px 8px 4px" }}>
          <div className="dm-sub">Users by session source · organic, paid search, paid social</div>
          <svg viewBox="0 0 380 100" width="100%" height={118} preserveAspectRatio="none" style={{ display: "block" }}>
            {[20, 45, 70, 95].map((y) => (
              <line key={y} x1="0" x2="380" y1={y} y2={y} stroke="#eceef1" />
            ))}
            <path data-ga-area d="M0 88 L30 82 L60 84 L90 70 L120 73 L150 58 L180 62 L210 46 L240 50 L270 33 L300 37 L330 20 L380 9 V100 H0 Z" fill="#1a73e8" opacity="0" style={{ fillOpacity: 0.1 }} />
            <path data-ga-line d="M0 88 L30 82 L60 84 L90 70 L120 73 L150 58 L180 62 L210 46 L240 50 L270 33 L300 37 L330 20 L380 9" fill="none" stroke="#1a73e8" strokeWidth="2.2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            <path data-ga-line d="M0 94 L30 92 L60 90 L90 86 L120 87 L150 80 L180 78 L210 72 L240 70 L270 62 L300 60 L330 52 L380 44" fill="none" stroke="#f29900" strokeWidth="1.6" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          </svg>
        </div>
      </div>

      {/* 1 · Search Console: performance, a query climbing to #1 */}
      <div className="dm-view" data-app={1} style={{ padding: "8px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {FAV.gsc}
          <span className="dm-h">Performance on Search results</span>
        </div>
        <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
          <GscTile label="Total clicks" value="0" color="#4285f4" hook="data-gsc-clicks" />
          <GscTile label="Total impressions" value="0" color="#5e35b1" hook="data-gsc-impr" />
          <GscTile label="Average CTR" value="2.6%" color="#00897b" hook="data-gsc-ctr" />
          <GscTile label="Average position" value="8.4" color="#e8710a" hook="data-gsc-pos" />
        </div>
        <svg viewBox="0 0 380 70" width="100%" height={74} preserveAspectRatio="none" style={{ display: "block", marginTop: 5 }}>
          {[15, 35, 55].map((y) => (
            <line key={y} x1="0" x2="380" y1={y} y2={y} stroke="#eceef1" />
          ))}
          <path data-gsc-line d="M0 60 L32 57 L64 58 L96 50 L128 52 L160 44 L192 45 L224 36 L256 37 L288 26 L320 24 L352 14 L380 8" fill="none" stroke="#4285f4" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          <path data-gsc-line d="M0 50 L32 51 L64 46 L96 47 L128 40 L160 41 L192 34 L224 35 L256 28 L288 27 L320 20 L352 18 L380 12" fill="none" stroke="#5e35b1" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <div className="dm-card" style={{ marginTop: 4 }}>
          <div className="dm-row" style={{ borderTop: 0, color: "#5f6368", height: 18, fontSize: 6.5 }}>
            <span style={{ flex: 1 }}>Top queries</span>
            <span style={{ width: 40, textAlign: "right" }}>Clicks</span>
            <span style={{ width: 46, textAlign: "right" }}>Position</span>
          </div>
          <div className="dm-row" data-gsc-hit>
            <span style={{ flex: 1, fontWeight: 600 }}>digital marketing company noida</span>
            <span style={{ width: 40, textAlign: "right" }} data-gsc-qclicks>
              0
            </span>
            <span style={{ width: 46, textAlign: "right", fontWeight: 700 }}>
              <span data-gsc-rank style={{ display: "inline-block", minWidth: 22, padding: "1px 4px", borderRadius: 7, background: "#fce8e6", color: "#c5221f", textAlign: "center" }}>
                8
              </span>
            </span>
          </div>
          <div className="dm-row">
            <span style={{ flex: 1 }}>seo agency delhi ncr</span>
            <span style={{ width: 40, textAlign: "right" }}>1,204</span>
            <span style={{ width: 46, textAlign: "right" }}>2.1</span>
          </div>
        </div>
      </div>

      {/* 2 · Google Ads: a new search campaign, keywords typed in, published */}
      <div className="dm-view" data-app={2} style={{ background: "#f8f9fa" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, height: 24, padding: "0 10px", background: "#fff", borderBottom: "1px solid #e3e5e8" }}>
          {FAV.gads}
          <span style={{ fontWeight: 700, fontSize: 9 }}>Google Ads</span>
          <span className="dm-sub" style={{ marginLeft: 6 }}>New campaign · Search · Sales</span>
        </div>
        <div style={{ padding: "7px 10px" }}>
          <div className="dm-card" style={{ padding: "6px 8px" }}>
            <div className="dm-sub">Keywords</div>
            <div data-gads-kws style={{ display: "flex", flexWrap: "wrap", gap: 3, minHeight: 34, marginTop: 4, alignContent: "flex-start" }}>
              {["digital marketing agency", "seo services noida", "ppc company delhi"].map((k, i) => (
                <span key={k} className="dm-chip" data-gads-kw={i} data-text={k} style={{ opacity: 0 }} />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
            <Metric label="Clicks" value="0" hook="data-gads-clicks" />
            <Metric label="CTR" value="0%" hook="data-gads-ctr" note="↑ above average" />
            <Metric label="Conversions" value="0" hook="data-gads-conv" />
          </div>
          <div className="dm-card" style={{ marginTop: 6, padding: "5px 8px", display: "flex", alignItems: "flex-end", gap: 4, height: 46 }}>
            <span className="dm-sub" style={{ alignSelf: "flex-start", width: 52 }}>Clicks · last 14 days</span>
            {[30, 42, 38, 55, 48, 62, 58, 70, 66, 78, 74, 86, 92, 100].map((h, i) => (
              <i key={i} data-gads-bar style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: i > 9 ? "#1a73e8" : "#aecbfa", transformOrigin: "50% 100%" }} />
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7 }}>
            <span className="dm-sub">Bid strategy</span>
            <b style={{ fontSize: 7.5 }}>Maximise conversions</b>
            <span data-gads-status style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 3, fontSize: 7.5, fontWeight: 700, color: "#188038", opacity: 0 }}>
              <i className="dm-dot" style={{ background: "#188038" }} /> Campaign enabled
            </span>
            <span className="dm-btn" data-gads-publish style={{ background: "#1a73e8" }}>
              Publish campaign
            </span>
          </div>
        </div>
      </div>

      {/* 3 · Meta Ads Manager: a lead campaign switched on */}
      <div className="dm-view" data-app={3}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, height: 24, padding: "0 10px", borderBottom: "1px solid #e3e5e8" }}>
          {FAV.meta}
          <span style={{ fontWeight: 700, fontSize: 9 }}>Ads Manager</span>
          <span className="dm-btn" style={{ marginLeft: "auto", background: "#1d8a3c", height: 15 }}>
            + Create
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, padding: "5px 10px 0", fontSize: 7.5, fontWeight: 600 }}>
          <span style={{ color: "#0866ff", borderBottom: "2px solid #0866ff", paddingBottom: 3 }}>Campaigns</span>
          <span style={{ color: "#606770" }}>Ad sets</span>
          <span style={{ color: "#606770" }}>Ads</span>
        </div>
        <div style={{ margin: "0 10px", border: "1px solid #e3e5e8", borderRadius: 6, overflow: "hidden" }}>
          <div className="dm-row" style={{ borderTop: 0, background: "#f5f6f7", color: "#606770", height: 17, fontSize: 6.5 }}>
            <span style={{ width: 16 }}>On</span>
            <span style={{ flex: 1 }}>Campaign</span>
            <span style={{ width: 46 }}>Delivery</span>
            <span style={{ width: 40, textAlign: "right" }}>Results</span>
            <span style={{ width: 44, textAlign: "right" }}>Cost / lead</span>
          </div>
          <div className="dm-row" data-meta-hit>
            <span className="dm-tog" data-meta-tog>
              <i />
            </span>
            <span style={{ flex: 1, fontWeight: 600 }}>Lead gen · Real estate NCR</span>
            <span style={{ width: 46, display: "flex", alignItems: "center", gap: 3 }}>
              <i className="dm-dot" data-meta-dot style={{ background: "#bec3c9" }} />
              <span data-meta-delivery>Off</span>
            </span>
            <span style={{ width: 40, textAlign: "right", fontWeight: 700 }} data-meta-results>
              0
            </span>
            <span style={{ width: 44, textAlign: "right" }} data-meta-cpl>
              —
            </span>
          </div>
          <div className="dm-row">
            <span className="dm-tog on">
              <i />
            </span>
            <span style={{ flex: 1 }}>Reels awareness · Brand</span>
            <span style={{ width: 46, display: "flex", alignItems: "center", gap: 3 }}>
              <i className="dm-dot" style={{ background: "#31a24c" }} />
              Active
            </span>
            <span style={{ width: 40, textAlign: "right" }}>1.2M</span>
            <span style={{ width: 44, textAlign: "right" }}>₹0.21</span>
          </div>
          <div className="dm-row">
            <span className="dm-tog on">
              <i />
            </span>
            <span style={{ flex: 1 }}>Retargeting · Site visitors</span>
            <span style={{ width: 46, display: "flex", alignItems: "center", gap: 3 }}>
              <i className="dm-dot" style={{ background: "#f7b928" }} />
              Learning
            </span>
            <span style={{ width: 40, textAlign: "right" }}>212</span>
            <span style={{ width: 44, textAlign: "right" }}>₹56</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 5, margin: "6px 10px 0" }}>
          <Metric label="Leads this week" value="0" hook="data-meta-leads" note="↑ 3.1×" />
          <Metric label="Reach" value="0" hook="data-meta-reach" />
          <Metric label="Amount spent" value="₹0" hook="data-meta-spent" />
        </div>
      </div>

      {/* 4 · Meta Business Suite planner: a post written, scheduled, liked */}
      <div className="dm-view" data-app={4} style={{ background: "#f0f2f5", padding: "7px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {FAV.planner}
          <span className="dm-h">Create post</span>
          <span className="dm-sub" style={{ marginLeft: 4 }}>Facebook · Instagram</span>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <div className="dm-card" style={{ flex: 1.25, padding: 6 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ width: 62, height: 62, borderRadius: 5, flex: "none", background: "linear-gradient(135deg,#f3c06b,#d9604a 55%,#7a4e8f)", color: "#fff", fontWeight: 800, fontSize: 9, lineHeight: 1.05, padding: 6, display: "flex", alignItems: "flex-end" }}>
                3× MORE LEADS
              </div>
              <div data-plan-caption className="dm-caret" style={{ fontSize: 8, lineHeight: 1.35, color: "#1c1e21", minHeight: 62 }} data-text="Launch week is here 🚀 How we tripled leads for a Noida brand, in 5 slides. #DigitalMarketing #SMM" />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <span className="dm-sub">📅 Mon, 10:00 AM</span>
              <span className="dm-btn" data-plan-schedule style={{ marginLeft: "auto", background: "#0866ff" }}>
                Schedule
              </span>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
            <div className="dm-card" style={{ padding: "6px 8px" }}>
              <div className="dm-sub">Followers</div>
              <div className="dm-big" data-plan-followers>
                12.4K
              </div>
              <div className="dm-up" data-plan-gain style={{ opacity: 0 }}>
                +2.4K this month
              </div>
            </div>
            <div className="dm-card" style={{ padding: "6px 8px", display: "flex", gap: 10, fontSize: 9, fontWeight: 700 }}>
              <span style={{ color: "#e0245e" }}>
                ♥ <span data-plan-likes>0</span>
              </span>
              <span style={{ color: "#606770" }}>
                💬 <span data-plan-comments>0</span>
              </span>
              <span style={{ color: "#606770" }}>
                ↗ <span data-plan-shares>0</span>
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, marginTop: 6 }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
            <div key={d} style={{ background: "#fff", borderRadius: 4, height: 34, padding: 3, fontSize: 6.5, color: "#606770" }}>
              {d}
              <div data-plan-slot={i} style={{ marginTop: 3, height: 12, borderRadius: 3, background: i % 2 ? "#e7f0ff" : "#fde8f1", opacity: i === 0 ? 0 : i < 5 ? 1 : 0.4 }} />
            </div>
          ))}
        </div>
        <div className="dm-toast" data-plan-toast>
          ✓ Post scheduled for Mon 10:00 AM
        </div>
      </div>

      {/* 5 · WordPress: a blog post written, SEO turns green, published */}
      <div className="dm-view" data-app={5} style={{ display: "flex" }}>
        <div style={{ width: 22, background: "#1d2327", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, paddingTop: 6 }}>
          {FAV.wp}
          {[0, 1, 2, 3].map((i) => (
            <i key={i} style={{ width: 9, height: 7, borderRadius: 2, background: i === 0 ? "#72aee6" : "#50575e" }} />
          ))}
        </div>
        <div style={{ flex: 1, position: "relative", padding: "8px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span className="dm-sub">Draft saved</span>
            <span className="dm-btn" data-wp-publish style={{ marginLeft: "auto", background: "#2271b1", borderRadius: 3 }}>
              Publish
            </span>
          </div>
          <div data-wp-title className="dm-caret" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: 15, lineHeight: 1.15, marginTop: 8, minHeight: 36, color: "#1e1e1e" }} data-text="10 SEO tips that still win clicks in 2027" />
          <div style={{ marginTop: 6 }}>
            {[96, 88, 92, 60, 0, 70, 94, 84].map((w, i) =>
              w === 0 ? (
                <div key={i} data-wp-line style={{ height: 8, width: "45%", marginTop: 7, borderRadius: 2, background: "#3c434a", transformOrigin: "0 50%" }} />
              ) : (
                <div key={i} data-wp-line style={{ height: 5, width: `${w}%`, marginTop: 4, borderRadius: 2, background: "#c9cdd2", transformOrigin: "0 50%" }} />
              ),
            )}
          </div>
          <div className="dm-toast" data-wp-toast>
            ✓ Post published · View post
          </div>
        </div>
        <div style={{ width: 104, borderLeft: "1px solid #e3e5e8", padding: "8px 8px", background: "#fff" }}>
          <div style={{ fontSize: 8, fontWeight: 700 }}>SEO</div>
          <div className="dm-sub" style={{ marginTop: 5 }}>
            Focus keyphrase
          </div>
          <div style={{ marginTop: 2, border: "1px solid #dcdcde", borderRadius: 3, padding: "3px 5px", fontSize: 7.5 }}>SEO tips</div>
          {[
            { label: "SEO", hook: "data-wp-seo" },
            { label: "Readability", hook: "data-wp-read" },
          ].map((r) => (
            <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: 7.5, whiteSpace: "nowrap" }}>
              <i className="dm-dot" {...{ [r.hook]: "" }} style={{ width: 8, height: 8, background: "#d63638" }} />
              {r.label}
              <b {...{ [`${r.hook}-text`]: "" }} style={{ marginLeft: "auto", fontSize: 7 }}>
                Needs work
              </b>
            </div>
          ))}
          <div className="dm-sub" style={{ marginTop: 10 }}>
            Words
          </div>
          <div data-wp-words style={{ fontSize: 15, fontWeight: 700 }}>
            0
          </div>
        </div>
      </div>

      {/* the pointer */}
      <svg data-cursor viewBox="0 0 12 18" width={11} height={16} style={{ position: "absolute", left: 0, top: 0, zIndex: 5, filter: "drop-shadow(0 1px 1px rgb(0 0 0 / .35))" }}>
        <path d="M1 1 L1 14 L4.4 10.8 L6.8 16.4 L9 15.4 L6.7 9.9 L11 9.9 Z" fill="#fff" stroke="#111" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* the bubbles: one per discipline, floating above the desk             */
/* ------------------------------------------------------------------ */

/**
 * Four spots in the empty sky above the laptop. A spot keeps its bubble's
 * edge pinned to `x` (`side` says which edge), so when bubbles are scaled up
 * on small screens they grow away from her face and the stage's edge.
 */
const SPOTS = {
  A: { x: 590, y: 300, side: "left" },
  B: { x: 1392, y: 128, side: "right" },
  C: { x: 590, y: 104, side: "left" },
  D: { x: 1392, y: 334, side: "right" },
} as const;

type BubbleKey = "seo" | "sem" | "google" | "meta" | "smm" | "content";
const BUBBLES: { key: BubbleKey; spot: keyof typeof SPOTS; label: string; value: string; color: string; icon: ReactNode }[] = [
  {
    key: "seo",
    spot: "A",
    label: "SEO",
    value: "#1 on Google",
    color: "#6f8f5e",
    icon: (
      <>
        <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#fff" strokeWidth="2.6" />
        <path d="M15 15 20.5 20.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    key: "sem",
    spot: "D",
    label: "SEM",
    value: "CTR 8.6% ↑",
    color: "#2f5d62",
    icon: <path d="M3.5 9.5h4l8-5v15l-8-5h-4zM7.5 14.5l1.6 5h2.6l-1.4-5M18.5 9q2 3 0 6" fill="#fff" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />,
  },
  {
    key: "google",
    spot: "B",
    label: "Google Ads",
    value: "142 conversions",
    color: "#1a73e8",
    icon: (
      <>
        <rect x="11" y="2" width="5.5" height="19" rx="2.75" fill="#fff" transform="rotate(-30 13.75 11.5)" />
        <rect x="7.5" y="2" width="5.5" height="19" rx="2.75" fill="#fde293" transform="rotate(30 10.25 11.5)" />
        <circle cx="5.6" cy="18" r="3" fill="#ceead6" />
      </>
    ),
  },
  {
    key: "meta",
    spot: "A",
    label: "Meta Ads",
    value: "Cost per lead ₹48 ↓",
    color: "#0866ff",
    icon: <path d="M7 7.5C4.2 7.5 3 10.6 3 12.6 3 14.9 4.3 16.5 6.4 16.5 9.2 16.5 10.6 13 12 10.8 13.4 8.6 14.6 7.5 16.8 7.5 19.6 7.5 21 10.3 21 12.6 21 14.9 19.8 16.5 17.6 16.5 14.8 16.5 13.4 13 12 10.8 10.6 8.6 9.4 7.5 7 7.5Z" fill="none" stroke="#fff" strokeWidth="2.4" />,
  },
  {
    key: "smm",
    spot: "C",
    label: "SMM",
    value: "+2.4K followers",
    color: "#d9604a",
    icon: <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#fff" />,
  },
  {
    key: "content",
    spot: "D",
    label: "Content marketing",
    value: "New blog post live",
    color: "#d9a21b",
    icon: (
      <>
        <rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="#fff" />
        <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" stroke="#d9a21b" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
];

/** Little reactions that float up off the screen. */
const PIPS = ["♥", "👍", "♥", "★", "♥", "💬", "♥", "👍", "↗", "♥"];

/**
 * On a small stage the bubbles would shrink to nothing, so they are drawn
 * bigger there: 1× from a 620 px wide scene, up to 1.8× on a phone.
 */
const BOOST = "clamp(1, tan(atan2(620px, 100cqw)), 1.8)";

function Bubble({ b }: { b: (typeof BUBBLES)[number] }) {
  const spot = SPOTS[b.spot];
  const left = spot.side === "left";
  const pos: CSSProperties = left ? { left: spot.x } : { right: STAGE.w - spot.x };
  return (
    <div style={{ position: "absolute", top: spot.y, ...pos, transform: "translateY(-50%)" }}>
      <div style={{ transform: `scale(${BOOST})`, transformOrigin: left ? "0% 50%" : "100% 50%" }}>
        <div data-bubble={b.key} style={{ opacity: 0, visibility: "hidden" }}>
          <div data-bob style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, padding: "12px 24px 12px 12px", borderRadius: 26, background: "#fffaf2", boxShadow: "0 5px 0 rgb(120 90 60 / 0.16), 0 16px 34px rgb(61 41 20 / 0.2)", border: "2px solid #efe2cf", whiteSpace: "nowrap" }}>
            <span style={{ width: 58, height: 58, borderRadius: 18, background: b.color, display: "grid", placeItems: "center", flex: "none", boxShadow: "inset 0 -4px 0 rgb(0 0 0 / 0.15)" }}>
              <svg viewBox="0 0 24 24" width={34} height={34}>
                {b.icon}
              </svg>
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
              <b style={{ fontSize: 27, lineHeight: 1.05, color: "#2b2f38", fontWeight: 800, letterSpacing: -0.4 }}>{b.label}</b>
              <span style={{ fontSize: 21, lineHeight: 1.1, color: b.color, fontWeight: 700 }}>{b.value}</span>
            </span>
            {/* tail toward the laptop */}
            <span style={{ position: "absolute", bottom: -13, [left ? "right" : "left"]: 46, width: 26, height: 26, background: "#fffaf2", borderRight: "2px solid #efe2cf", borderBottom: "2px solid #efe2cf", transform: "rotate(45deg) skew(8deg,8deg)", borderBottomRightRadius: 6 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Img({ box, ...rest }: { box: Box; [k: `data-${string}`]: string | number | undefined }) {
  return <image {...rest} href={box.src} x={box.x} y={box.y} width={box.w} height={box.h} />;
}

/**
 * Floor 06 · the growth desk, live.
 *
 * The marketer works through a browser full of real tools: Google Analytics
 * (users and key events climb, the chart draws), Search Console (clicks rise
 * and a money query climbs from #8 to #1), Google Ads (she types the keywords
 * into a new search campaign and publishes it), Meta Ads Manager (a lead
 * campaign is switched on and leads tick in), Meta Business Suite (a post is
 * written and scheduled, likes and followers pour in) and WordPress (a blog
 * post is written, its SEO check turns green, it goes live). The pointer
 * clicks from tab to tab; her fingertips tap the keys and her hands rock while
 * she types; she blinks on her own clock and raises a brow at each win. A
 * bubble pops up for each discipline: SEO, SEM, Google Ads, Meta Ads, SMM and
 * content marketing. Reduced motion: Search Console at #1 with two bubbles up.
 */
function MarketerScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
      const set = (sel: string, text: string) => void (one(sel).textContent = text);

      const screen = one("[data-screen]");
      const tabs = all("[data-tab]");
      const views = all("[data-app]");
      const url = one("[data-url]");
      const bubble = (k: BubbleKey) => one(`[data-bubble="${k}"]`);

      const show = (i: number) => {
        tabs.forEach((t, j) => t.classList.toggle("on", i === j));
        views.forEach((v, j) => gsap.set(v, { autoAlpha: i === j ? 1 : 0 }));
        url.textContent = APPS[i].url;
      };

      /* ---------------- every app's resting and finished states ---------------- */
      const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(Math.round(n)));
      const comma = (n: number) => Math.round(n).toLocaleString("en-IN");
      const gscRank = one("[data-gsc-rank]");
      const rankStyle = (r: number) => {
        gscRank.textContent = String(r);
        Object.assign(gscRank.style, r <= 1 ? { background: "#e6f4ea", color: "#188038" } : r <= 3 ? { background: "#fef7e0", color: "#b06000" } : { background: "#fce8e6", color: "#c5221f" });
      };
      const typeText = (el: HTMLElement, n: number) => {
        el.textContent = (el.dataset.text ?? "").slice(0, Math.floor(n));
      };
      const tog = one("[data-meta-tog]");
      const metaOn = (on: boolean) => {
        tog.classList.toggle("on", on);
        one("[data-meta-dot]").style.background = on ? "#31a24c" : "#bec3c9";
        set("[data-meta-delivery]", on ? "Active" : "Off");
      };
      const wpCheck = (hook: string, level: 0 | 1 | 2) => {
        one(`[${hook}]`).style.background = ["#d63638", "#dba617", "#00a32a"][level];
        set(`[${hook}-text]`, ["Needs work", "OK", "Good"][level]);
      };
      const reset = () => {
        // GA
        set("[data-ga-users]", "0");
        set("[data-ga-events]", "0");
        set("[data-ga-live]", "0");
        gsap.set(all("[data-ga-line]"), { strokeDashoffset: 1 });
        gsap.set(one("[data-ga-area]"), { opacity: 0 });
        // GSC
        set("[data-gsc-clicks]", "0");
        set("[data-gsc-impr]", "0");
        set("[data-gsc-ctr]", "2.6%");
        set("[data-gsc-pos]", "8.4");
        set("[data-gsc-qclicks]", "0");
        rankStyle(8);
        gsap.set(all("[data-gsc-line]"), { strokeDashoffset: 1 });
        one("[data-gsc-hit]").style.background = "";
        // Google Ads
        all("[data-gads-kw]").forEach((c) => ((c.textContent = ""), gsap.set(c, { opacity: 0 })));
        set("[data-gads-clicks]", "0");
        set("[data-gads-ctr]", "0%");
        set("[data-gads-conv]", "0");
        gsap.set(one("[data-gads-status]"), { opacity: 0 });
        gsap.set(all("[data-gads-bar]"), { scaleY: 0.08 });
        gsap.set(one("[data-gads-publish]"), { opacity: 1, scale: 1 });
        // Meta
        metaOn(false);
        set("[data-meta-results]", "0");
        set("[data-meta-cpl]", "—");
        set("[data-meta-leads]", "0");
        set("[data-meta-reach]", "0");
        set("[data-meta-spent]", "₹0");
        one("[data-meta-hit]").style.background = "";
        // planner
        typeText(one("[data-plan-caption]"), 0);
        set("[data-plan-followers]", "12.4K");
        set("[data-plan-likes]", "0");
        set("[data-plan-comments]", "0");
        set("[data-plan-shares]", "0");
        gsap.set([one("[data-plan-gain]"), one("[data-plan-toast]")], { opacity: 0 });
        gsap.set(one('[data-plan-slot="0"]'), { opacity: 0, y: -6 });
        // WordPress
        typeText(one("[data-wp-title]"), 0);
        gsap.set(all("[data-wp-line]"), { scaleX: 0 });
        wpCheck("data-wp-seo", 0);
        wpCheck("data-wp-read", 0);
        set("[data-wp-words]", "0");
        gsap.set(one("[data-wp-toast]"), { opacity: 0 });
        gsap.set(one("[data-wp-publish]"), { scale: 1 });
      };

      const cursor = one<SVGSVGElement>("[data-cursor]");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        reset();
        show(1);
        set("[data-gsc-clicks]", "12.4K");
        set("[data-gsc-impr]", "486K");
        set("[data-gsc-ctr]", "4.8%");
        set("[data-gsc-pos]", "3.1");
        set("[data-gsc-qclicks]", "2,318");
        rankStyle(1);
        gsap.set(all("[data-gsc-line]"), { strokeDashoffset: 0 });
        gsap.set(cursor, { autoAlpha: 0 });
        gsap.set([bubble("seo"), bubble("google")], { autoAlpha: 1 });
        return;
      }

      /* ---------------- face and hands ---------------- */
      const lid = one<SVGGElement>("[data-lid]");
      const brow = one<SVGImageElement>("[data-brow]");
      const hands = { far: one<SVGGElement>("[data-hand=far]"), near: one<SVGGElement>("[data-hand=near]") };
      const tips = all<SVGImageElement>("[data-tip]");
      const wisps = all<SVGGElement>("[data-wisp]");

      const blink = (slow = 1) =>
        gsap
          .timeline()
          .to(lid, { y: EYE.lift, duration: 0.07 * slow, ease: "power2.in" })
          .to(lid, { y: 0, duration: 0.12 * slow, ease: "power2.out" }, `+=${0.04 * slow}`);
      /** A win: the brow lifts, a quick happy blink. */
      const delight = () =>
        gsap
          .timeline()
          .to(brow, { y: -3.2, rotation: -2, transformOrigin: "40% 100%", duration: 0.25, ease: "back.out(2.4)" })
          .add(blink(1.3), 0.15)
          .to(brow, { y: 0, rotation: 0, duration: 0.5, ease: "power2.inOut" }, 1.1);

      let running = false;
      let typing = false;
      let lastTip = -1;
      const tap = contextSafe(() => {
        if (running && typing) {
          let i = Math.floor(Math.random() * tips.length);
          if (i === lastTip) i = (i + 1 + Math.floor(Math.random() * (tips.length - 1))) % tips.length;
          lastTip = i;
          const t = tips[i];
          const depth = 2.2 + Math.random() * 1.4;
          const hand = TIPS[i].hand;
          gsap
            .timeline()
            .to(t, { x: TIPS[i].dx * depth, y: TIPS[i].dy * depth, duration: 0.05, ease: "power2.in", overwrite: true })
            .to(t, { x: 0, y: 0, duration: 0.12, ease: "power2.out" });
          gsap
            .timeline()
            .to(hands[hand], { rotation: hand === "far" ? 0.7 : 0.55, y: 0.8, svgOrigin: WRIST[hand], duration: 0.06, ease: "power2.in", overwrite: true })
            .to(hands[hand], { rotation: 0, y: 0, svgOrigin: WRIST[hand], duration: 0.16, ease: "power2.out" });
        }
        gsap.delayedCall(0.075 + Math.random() * 0.09 + (Math.random() < 0.1 ? 0.18 : 0), tap);
      });
      const blinkLoop = contextSafe(() => {
        if (running) {
          blink();
          if (Math.random() < 0.2) gsap.delayedCall(0.28, () => void blink());
        }
        gsap.delayedCall(2.2 + Math.random() * 2.6, blinkLoop);
      });

      const steam = wisps.map((w, i) =>
        gsap
          .timeline({ repeat: -1, delay: i * 1.2, paused: true })
          .fromTo(w, { y: 14, opacity: 0, scaleX: 0.8 }, { y: -24, opacity: 0.75, scaleX: 1.15, duration: 1.7, ease: "sine.out", svgOrigin: `${STEAM[i].x} ${STEAM_Y}` })
          .to(w, { y: -64, opacity: 0, scaleX: 1.5, duration: 1.9, ease: "sine.in", svgOrigin: `${STEAM[i].x} ${STEAM_Y}` }),
      );
      const bobs = all("[data-bob]").map((b, i) =>
        gsap.to(b, { y: -7, rotation: i % 2 ? 1.2 : -1.2, duration: 1.8 + i * 0.17, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
      );

      /* ---------------- the pointer ---------------- */
      const at = (el: HTMLElement) => {
        let x = el.offsetWidth / 2;
        let y = el.offsetHeight / 2;
        for (let n: HTMLElement | null = el; n && n !== screen; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x: x - 2, y: y - 2 };
      };
      gsap.set(cursor, { x: 250, y: 200 });
      /** The pointer glides to `el` (her near hand drifts on the keys as she steers), then clicks. */
      const clickOn = (el: () => HTMLElement, dur = 0.55) => {
        const tl = gsap.timeline();
        tl.add(() => void (typing = false))
          .to(cursor, { x: () => at(el()).x, y: () => at(el()).y, duration: dur, ease: "power2.inOut" })
          .to(hands.near, { x: 2.2, y: -0.8, duration: dur * 0.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<")
          .to(cursor, { scale: 0.82, duration: 0.07, transformOrigin: "0 0" })
          .to(tips[2], { x: 0.8, y: 3, duration: 0.06, ease: "power2.in" }, "<")
          .to(cursor, { scale: 1, duration: 0.1 })
          .to(tips[2], { x: 0, y: 0, duration: 0.12, ease: "power2.out" }, "<");
        return tl;
      };
      const press = (el: HTMLElement) => gsap.timeline().to(el, { scale: 0.9, duration: 0.07 }).to(el, { scale: 1, duration: 0.18, ease: "back.out(3)" });
      const openApp = (i: number) => clickOn(() => tabs[i], 0.6).add(() => show(i));
      const counter = (obj: Record<string, number>, prop: string, to: number, duration: number, out: () => void, ease = "power2.out") =>
        gsap.to(obj, { [prop]: to, duration, ease, onUpdate: out });
      /** Types an element's `data-text` into it with a caret, her fingers going. */
      const typeInto = (el: HTMLElement, cps: number) => {
        const s = { n: 0 };
        const len = (el.dataset.text ?? "").length;
        return gsap
          .timeline()
          .add(() => void ((typing = true), (s.n = 0), el.classList.add("dm-caret")))
          .to(s, { n: len, duration: len / cps, ease: "none", onUpdate: () => typeText(el, s.n) })
          .add(() => void ((typing = false), el.classList.remove("dm-caret")));
      };

      /* ---------------- bubbles and pips ---------------- */
      const pop = (key: BubbleKey, hold: number) =>
        gsap
          .timeline()
          .fromTo(bubble(key), { autoAlpha: 0, scale: 0.4, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(2)", immediateRender: false })
          .to(bubble(key), { autoAlpha: 0, scale: 0.85, y: -24, duration: 0.45, ease: "power2.in" }, `+=${hold}`);
      const pips = all("[data-pip]");
      let pipAt = 0;
      const burst = contextSafe((n: number, from: Pt) => {
        for (let i = 0; i < n; i++) {
          const p = pips[pipAt++ % pips.length];
          gsap.killTweensOf(p);
          gsap
            .timeline({ delay: i * 0.16 })
            .set(p, { x: from[0] + gsap.utils.random(-70, 70), y: from[1], autoAlpha: 0, scale: 0.5, rotation: gsap.utils.random(-20, 20) })
            .to(p, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(2)" })
            .to(p, { y: `-=${gsap.utils.random(150, 230)}`, x: `+=${gsap.utils.random(-50, 50)}`, duration: 1.6, ease: "sine.out" }, 0)
            .to(p, { autoAlpha: 0, duration: 0.45 }, 1.2);
        }
      });

      /* ---------------- the story: six tools, one loop ---------------- */
      // Every step is placed explicitly ("label+=t" or ">" = after the previous
      // step) so a bubble still floating never holds up the next tool.
      const START = { users: 0, events: 0, live: 0, clicks: 0, impr: 0, ctr: 2.6, pos: 8.4, q: 0, rank: 8, gclicks: 0, gctr: 0, conv: 0, leads: 0, reach: 0, spent: 0, cpl: 92, foll: 12.4, likes: 0, comments: 0, shares: 0, words: 0 };
      const gs = { ...START };
      const story = gsap.timeline({ repeat: -1, paused: true });
      story.add(() => void (reset(), Object.assign(gs, START)), 0);

      // 0 · Analytics
      story
        .add(openApp(0), 0.1)
        .addLabel("ga", ">")
        .to(all("[data-ga-line]"), { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut", stagger: 0.2 }, "ga")
        .to(one("[data-ga-area]"), { opacity: 1, duration: 0.8 }, "ga+=0.9")
        .add(counter(gs, "users", 24800, 1.6, () => set("[data-ga-users]", k(gs.users))), "ga")
        .add(counter(gs, "events", 1284, 1.6, () => set("[data-ga-events]", comma(gs.events))), "ga+=0.2")
        .add(counter(gs, "live", 318, 1.2, () => set("[data-ga-live]", comma(gs.live))), "ga+=0.3")
        .to(all("[data-ga-bar]"), { height: () => `${gsap.utils.random(25, 100)}%`, duration: 0.4, stagger: { each: 0.05, repeat: 3, yoyo: true } }, "ga")
        .add(delight(), "ga+=1.7");

      // 1 · Search Console → SEO
      story
        .add(openApp(1), "ga+=2.7")
        .addLabel("gsc", ">")
        .to(all("[data-gsc-line]"), { strokeDashoffset: 0, duration: 1.5, ease: "power1.inOut", stagger: 0.15 }, "gsc")
        .add(counter(gs, "clicks", 12400, 1.6, () => set("[data-gsc-clicks]", k(gs.clicks))), "gsc")
        .add(counter(gs, "impr", 486000, 1.6, () => set("[data-gsc-impr]", k(gs.impr))), "gsc")
        .add(counter(gs, "ctr", 4.8, 1.6, () => set("[data-gsc-ctr]", `${gs.ctr.toFixed(1)}%`)), "gsc")
        .add(counter(gs, "pos", 3.1, 1.8, () => set("[data-gsc-pos]", gs.pos.toFixed(1))), "gsc")
        .add(counter(gs, "q", 2318, 1.8, () => set("[data-gsc-qclicks]", comma(gs.q))), "gsc")
        .add(counter(gs, "rank", 1, 1.8, () => rankStyle(Math.max(1, Math.round(gs.rank))), "power1.inOut"), "gsc")
        .add(() => void (one("[data-gsc-hit]").style.background = "#e6f4ea"), "gsc+=1.8")
        .add(pop("seo", 3.4), "gsc+=1.7")
        .add(delight(), "gsc+=1.8");

      // 2 · Google Ads → SEM, Google Ads
      const kws = all("[data-gads-kw]");
      story.add(openApp(2), "gsc+=3.1").addLabel("gads", ">");
      kws.forEach((c, i) => story.set(c, { opacity: 1 }, i ? ">+=0.15" : "gads+=0.15").add(typeInto(c, 26), ">"));
      story
        .add(clickOn(() => one("[data-gads-publish]"), 0.5), ">+=0.2")
        .add(press(one("[data-gads-publish]")), ">")
        .to(one("[data-gads-status]"), { opacity: 1, duration: 0.3 }, "<")
        .addLabel("gadsLive", "<")
        .add(counter(gs, "gclicks", 3962, 1.6, () => set("[data-gads-clicks]", comma(gs.gclicks))), "gadsLive")
        .add(counter(gs, "gctr", 8.6, 1.6, () => set("[data-gads-ctr]", `${gs.gctr.toFixed(1)}%`)), "gadsLive")
        .add(counter(gs, "conv", 142, 1.8, () => set("[data-gads-conv]", comma(gs.conv))), "gadsLive")
        .to(all("[data-gads-bar]"), { scaleY: 1, duration: 0.5, ease: "back.out(1.6)", stagger: 0.07 }, "gadsLive")
        .add(pop("sem", 2.6), "gadsLive+=0.5")
        .add(pop("google", 3.2), "gadsLive+=1.4")
        .add(delight(), "gadsLive+=1.5");

      // 3 · Meta Ads Manager → Meta Ads
      story
        .add(openApp(3), "gadsLive+=2.5")
        .add(clickOn(() => tog, 0.5), ">+=0.25")
        .add(() => metaOn(true), ">")
        .addLabel("metaLive", ">")
        .add(() => void (one("[data-meta-hit]").style.background = "#eef5ff"), "metaLive")
        .add(counter(gs, "leads", 386, 1.8, () => (set("[data-meta-leads]", comma(gs.leads)), set("[data-meta-results]", comma(gs.leads)))), "metaLive")
        .add(counter(gs, "reach", 184000, 1.8, () => set("[data-meta-reach]", k(gs.reach))), "metaLive")
        .add(counter(gs, "spent", 18560, 1.8, () => set("[data-meta-spent]", `₹${comma(gs.spent)}`)), "metaLive")
        .add(counter(gs, "cpl", 48, 1.8, () => set("[data-meta-cpl]", `₹${Math.round(gs.cpl)}`)), "metaLive")
        .add(() => burst(5, [960, 430]), "metaLive+=0.3")
        .add(pop("meta", 3.2), "metaLive+=0.9")
        .add(delight(), "metaLive+=1");

      // 4 · Business Suite → SMM
      story
        .add(openApp(4), "metaLive+=2.5")
        .add(typeInto(one("[data-plan-caption]"), 30), ">+=0.2")
        .add(clickOn(() => one("[data-plan-schedule]"), 0.45), ">+=0.15")
        .add(press(one("[data-plan-schedule]")), ">")
        .to(one("[data-plan-toast]"), { opacity: 1, duration: 0.25 }, "<")
        .to(one('[data-plan-slot="0"]'), { opacity: 1, y: 0, duration: 0.4, ease: "bounce.out" }, "<")
        .addLabel("smmLive", "<")
        .add(counter(gs, "likes", 1860, 1.8, () => set("[data-plan-likes]", k(gs.likes))), "smmLive")
        .add(counter(gs, "comments", 214, 1.8, () => set("[data-plan-comments]", comma(gs.comments))), "smmLive")
        .add(counter(gs, "shares", 96, 1.8, () => set("[data-plan-shares]", comma(gs.shares))), "smmLive")
        .add(counter(gs, "foll", 14.8, 1.8, () => set("[data-plan-followers]", `${gs.foll.toFixed(1)}K`)), "smmLive")
        .to(one("[data-plan-gain]"), { opacity: 1, duration: 0.3 }, "smmLive+=0.8")
        .to(one("[data-plan-toast]"), { opacity: 0, duration: 0.3 }, "smmLive+=1.6")
        .add(() => burst(8, [1000, 440]), "smmLive")
        .add(pop("smm", 3.2), "smmLive+=0.4")
        .add(delight(), "smmLive+=0.6");

      // 5 · WordPress → Content marketing
      const lines = all("[data-wp-line]");
      story
        .add(openApp(5), "smmLive+=2.5")
        .add(typeInto(one("[data-wp-title]"), 22), ">+=0.2")
        .add(() => void (typing = true), ">")
        .addLabel("wpBody", ">");
      lines.forEach((l, i) => {
        story.to(l, { scaleX: 1, duration: 0.32, ease: "none" }, i ? ">+=0.04" : "wpBody");
        if (i === 3) story.add(() => (wpCheck("data-wp-seo", 1), wpCheck("data-wp-read", 1)), ">");
        if (i === 6) story.add(() => wpCheck("data-wp-seo", 2), ">");
      });
      story
        .add(() => (wpCheck("data-wp-read", 2), void (typing = false)), ">")
        .add(counter(gs, "words", 1240, lines.length * 0.36, () => set("[data-wp-words]", comma(gs.words)), "none"), "wpBody")
        .add(clickOn(() => one("[data-wp-publish]"), 0.5), "wpBody+=3.2")
        .add(press(one("[data-wp-publish]")), ">")
        .to(one("[data-wp-toast]"), { opacity: 1, duration: 0.25 }, "<")
        .addLabel("wpLive", "<")
        .add(pop("content", 3.2), "wpLive+=0.1")
        .add(delight(), "wpLive+=0.2")
        .to({}, { duration: 4.8 }, "wpLive");

      /* ---------------- run only on screen, after the page intro ---------------- */
      let entered = false;
      let onScreen = true;
      const loops = [...steam, ...bobs];
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running) story.play();
        else story.pause();
        loops.forEach((tl) => (running ? tl.play() : tl.pause()));
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      reset();
      show(0);
      tap();
      blinkLoop();
      const stopWaiting = afterIntro(contextSafe(() => void ((entered = true), sync())));

      return () => {
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("blur")} x="-100%" y="-20%" width="300%" height="140%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <clipPath id={id("eye")}>
              <polygon points={EYE.open} />
            </clipPath>
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.45" stopColor="#cf8f5f" />
              <stop offset="0.9" stopColor="#e6a978" />
            </linearGradient>
          </defs>

          <image href={baseImg.src} x={0} y={0} width={STAGE.w} height={STAGE.h} />

          {/* coffee steam */}
          <g filter={`url(#${id("blur")})`}>
            {STEAM.map((s, i) => (
              <g key={i} data-wisp style={{ opacity: 0 }}>
                <path d={s.d} transform={`translate(${s.x} ${STEAM_Y})`} fill="none" stroke="#fffaf3" strokeWidth={s.w} strokeLinecap="round" />
              </g>
            ))}
          </g>

          {/* hands, each with its fingertips */}
          {(["far", "near"] as const).map((h) => (
            <g key={h} data-hand={h}>
              <Img box={IMG[h]} />
              {TIPS.map((t, i) => (t.hand === h ? <image key={i} data-tip={i} href={t.src} x={t.x} y={t.y} width={t.w} height={t.h} /> : null))}
            </g>
          ))}

          {/* the eye: the lid slides down inside the opening */}
          <g clipPath={`url(#${id("eye")})`}>
            <g data-lid>
              <g transform={`translate(0 ${-EYE.lift})`}>
                <path d={EYE.lid} fill={`url(#${id("lid")})`} />
                <path d={EYE.lash} fill="none" stroke="#2a160c" strokeWidth={2.6} strokeLinecap="round" />
              </g>
            </g>
          </g>
          <Img box={IMG.brow} data-brow />
        </svg>

        {/* the laptop screen */}
        <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN.w, height: SCREEN.h, transformOrigin: "0 0", transform: quadMatrix(SCREEN.w, SCREEN.h, SCREEN.quad) }}>
          <Screen />
        </div>

        {/* reactions off the screen, and the bubbles */}
        {PIPS.map((p, i) => (
          <span
            key={i}
            data-pip
            style={{ position: "absolute", left: 0, top: 0, marginLeft: -22, marginTop: -22, width: 44, height: 44, borderRadius: 22, display: "grid", placeItems: "center", background: "#fffaf2", boxShadow: "0 6px 14px rgb(61 41 20 / 0.22)", color: "#e0245e", fontSize: 24, fontWeight: 700, opacity: 0, visibility: "hidden" }}
          >
            {p}
          </span>
        ))}
        {BUBBLES.map((b) => (
          <Bubble key={b.key} b={b} />
        ))}
      </div>
    </div>
  );
}

export default MarketerScene;
