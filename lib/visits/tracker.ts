/**
 * The visit tracker: which pages, for how long, and every click on a call,
 * WhatsApp, email or other link.
 *
 * Built to cost the page nothing:
 * - no library, no timers ticking, no layout reads while scrolling (at most two a second);
 * - all listeners are passive, one per event type, on the document;
 * - events wait in memory and leave together through sendBeacon, which the
 *   browser sends in the background at low priority: 5s after a page opens,
 *   when the visitor leaves or switches tab, and right after a call / WhatsApp click.
 *
 * Time only counts while the tab is visible and the visitor is active: after
 * IDLE_MS without a move, scroll or key the clock stops until the next one.
 */
import { EARLY_CLICKS, VISITS_URL, type WireBatch, type WireEvent } from "./shared";

const STORE = "ctm-visit";
const IDLE_MS = 60_000;
/** Away for longer than this and the next page is a new visit. */
const VISIT_GAP_MS = 30 * 60_000;
const SEND_AFTER_MS = 5_000;
const MAX_CLICKS_PER_PAGE = 40;

type Visit = { v: string; s: string; t: number; r?: string; q?: string };
type Page = { id: string; path: string; from: string; at: number; active: number; depth: number; clicks: number; sent: number };
type Waiting = Omit<WireEvent, "a"> & { at: number };

let visit: Visit | null = null;
let page: Page | null = null;
let waiting: Waiting[] = [];
let lastActive = 0; // 0 while the tab is hidden
let lastDepthCheck = 0;
let sendTimer = 0;
let lastContact = "";
let lastContactAt = 0;

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, "0")).join("");
const tidy = (text: string | null | undefined, max = 80) => (text ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function readStore(): Visit | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as Visit | null;
    return saved?.v && saved.s ? saved : null;
  } catch {
    return null;
  }
}

function saveVisit() {
  if (!visit) return;
  visit.t = Date.now();
  try {
    localStorage.setItem(STORE, JSON.stringify(visit));
  } catch {
    /* private mode: the visit lives in memory only */
  }
}

/** Carries on this browser's visit, or starts a new one after a long break. */
function openVisit(arriving: boolean) {
  const saved = readStore() ?? visit;
  if (saved && Date.now() - saved.t < VISIT_GAP_MS) visit = saved;
  else {
    visit = { v: saved?.v ?? newId(), s: newId(), t: 0 };
    if (arriving) {
      try {
        const from = document.referrer ? new URL(document.referrer) : null;
        if (from && from.host !== location.host) visit.r = from.host;
      } catch {
        /* an odd referrer: treat as direct */
      }
      const campaign = new URLSearchParams();
      new URLSearchParams(location.search).forEach((value, key) => {
        if (/^utm_(source|medium|campaign)$/.test(key)) campaign.set(key, value.slice(0, 80));
        else if (/^(gclid|gbraid|wbraid|fbclid|msclkid)$/.test(key)) campaign.set(key, "1");
      });
      if (campaign.size) visit.q = campaign.toString();
    }
  }
  saveVisit();
}

/** Adds the time since the last sign of life to the open page. */
function countTime() {
  if (!lastActive || !page) return;
  const now = Date.now();
  page.active += Math.min(Math.max(now - lastActive, 0), IDLE_MS);
  lastActive = now;
}

function checkDepth() {
  if (!page) return;
  const height = document.documentElement.scrollHeight;
  if (height) page.depth = Math.max(page.depth, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height) * 100)));
}

const pageEvent = (p: Page): Waiting => ({ i: p.id, k: "page", p: p.path, at: p.at, f: p.from, d: Math.round(p.active), s: p.depth });

function send() {
  window.clearTimeout(sendTimer);
  sendTimer = 0;
  countTime();
  // the open page goes along with its time so far (the same id again later just updates it)
  if (page && page.active - page.sent >= 1000) {
    waiting.push(pageEvent(page));
    page.sent = page.active;
  }
  if (!visit || !waiting.length) return;
  const now = Date.now();
  const batch: WireBatch = {
    v: visit.v,
    s: visit.s,
    r: visit.r,
    q: visit.q,
    z: Intl.DateTimeFormat().resolvedOptions().timeZone,
    t: navigator.maxTouchPoints > 1 ? 1 : undefined,
    e: waiting.map(({ at, ...event }) => ({ ...event, a: Math.max(now - at, 0) })),
  };
  waiting = [];
  saveVisit();
  const body = new Blob([JSON.stringify(batch)], { type: "application/json" });
  if (!navigator.sendBeacon?.(VISITS_URL, body)) void fetch(VISITS_URL, { method: "POST", body, keepalive: true }).catch(() => {});
}

function sendSoon(ms = SEND_AFTER_MS) {
  if (sendTimer) {
    if (ms >= SEND_AFTER_MS) return;
    window.clearTimeout(sendTimer);
  }
  sendTimer = window.setTimeout(send, ms);
}

function openPage(path: string, from: string) {
  page = { id: newId(), path, from, at: Date.now(), active: 0, depth: 0, clicks: 0, sent: 0 };
  waiting.push(pageEvent(page));
  lastActive = document.visibilityState === "visible" ? Date.now() : 0;
  sendSoon();
}

/** Back after a long break on the same page: that is a new visit. */
function renewIfStale(since: number) {
  if (!page || Date.now() - since < VISIT_GAP_MS) return;
  send();
  openVisit(false);
  openPage(page.path, "");
}

function onActivity() {
  if (!lastActive) return;
  const since = lastActive;
  countTime();
  renewIfStale(since);
}

function onScroll() {
  onActivity();
  const now = Date.now();
  if (now - lastDepthCheck < 500) return;
  lastDepthCheck = now;
  checkDepth();
}

function onVisibility() {
  if (document.visibilityState === "hidden") {
    send();
    lastActive = 0;
  } else {
    const since = visit?.t ?? Date.now();
    lastActive = Date.now();
    renewIfStale(since);
  }
}

/** What a link does: a call, a WhatsApp chat, an email, or a way to another site. */
function readLink(href: string): { k: WireEvent["k"]; h?: string } {
  if (/^tel:/i.test(href)) return { k: "call", h: href.slice(4).replace(/[^+\d]/g, "") };
  // only a chat with a number counts; "share on WhatsApp" links have none
  const chat = href.match(/(?:wa\.me\/|whatsapp\.com\/send\/?\?(?:.*&)?phone=|^whatsapp:\/\/send\?(?:.*&)?phone=)\+?(\d{6,})/i);
  if (chat) return { k: "whatsapp", h: `+${chat[1]}` };
  if (/^mailto:[^?]/i.test(href)) return { k: "email", h: href.slice(7).split("?")[0] };
  if (/^https?:/i.test(href)) {
    try {
      const host = new URL(href).host;
      if (host !== location.host) return { k: "link", h: host };
    } catch {
      /* a broken link: a plain click */
    }
  }
  return { k: "click", h: href.startsWith("/") || href.startsWith("#") ? href.split("?")[0] : undefined };
}

/** The part of the page a button sits in: "Footer", "Menu", or its section's name. */
function whereIs(el: Element): string {
  const named = el.closest("[data-track]")?.getAttribute("data-track");
  if (named) return named;
  if (el.closest("footer")) return "Footer";
  if (el.closest("header, nav, [role=dialog]")) return "Menu";
  const section = el.closest("section, article, aside");
  return tidy(section?.getAttribute("aria-label") || section?.querySelector("h1, h2, h3")?.textContent || section?.id, 60);
}

function onClick(event: MouseEvent) {
  const el = event.target instanceof Element ? event.target.closest("a, button, [role=button]") : null;
  if (!el || !page) return;
  onActivity();
  record(el, Date.now());
}

function record(el: Element, at: number) {
  if (!page) return;
  // getAttribute, not .href: links drawn inside an SVG have no string href
  const link = readLink(el.getAttribute("href") ?? "");
  const contact = link.k === "call" || link.k === "whatsapp";
  if (contact) {
    // a double click is one call
    if (lastContact === link.k + link.h && at - lastContactAt < 1500) return;
    lastContact = link.k + link.h;
    lastContactAt = at;
  } else if (++page.clicks > MAX_CLICKS_PER_PAGE) return;
  waiting.push({
    i: newId(),
    k: link.k,
    p: page.path,
    at,
    l: tidy(el.getAttribute("aria-label") || el.textContent || el.getAttribute("title")),
    h: link.h?.slice(0, 120),
    w: whereIs(el),
  });
  sendSoon(contact ? 0 : SEND_AFTER_MS);
}

function start() {
  openVisit(true);
  const passive = { passive: true, capture: true };
  document.addEventListener("click", onClick, passive);
  document.addEventListener("pointermove", onActivity, passive);
  document.addEventListener("pointerdown", onActivity, passive);
  document.addEventListener("keydown", onActivity, passive);
  document.addEventListener("scroll", onScroll, passive);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", send);
}

/** A page was opened (first load or a link inside the site). */
export function trackPage(path: string) {
  if (page?.path === path) return;
  const first = !visit;
  if (first) start();
  else {
    countTime();
    if (page) waiting.push(pageEvent(page)); // the page being left, with its final time
    openVisit(false);
  }
  openPage(path, page?.path ?? "");
  if (first) {
    // it was opened when the browser started loading it, not when this script ran
    waiting[waiting.length - 1].at = page!.at = Math.round(performance.timeOrigin);
    const store = window as unknown as Record<string, [Element, number][] | undefined>;
    store[EARLY_CLICKS]?.forEach(([el, at]) => record(el, at));
    store[EARLY_CLICKS] = undefined; // the inline script stops listening in
  }
}

/** The visit, for the header sent with the website's forms. */
export const visitTag = () => (visit ? `${visit.v}.${visit.s}` : "");
