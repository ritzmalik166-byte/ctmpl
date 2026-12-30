/** Shared by the browser tracker (tracker.ts) and the server (ingest.ts). Keep it tiny: it ships to every visitor. */

export const VISITS_URL = "/api/visits";
/** Sent with the website's forms: "<visitorId>.<sessionId>", so an enquiry can be matched to its visit. */
export const VISIT_HEADER = "X-Visit";

/**
 * Inline <head> script: remembers clicks on call / WhatsApp links made before
 * React has loaded (slow phones); the tracker collects them when it starts.
 */
export const EARLY_CLICKS = "__ctmEarly";
export const earlyClicksScript = `window.${EARLY_CLICKS}=[];document.addEventListener("click",function(e){var q=window.${EARLY_CLICKS},a=q&&e.target.closest&&e.target.closest("a[href]");a&&/^tel:|wa\\.me|whatsapp/i.test(a.getAttribute("href"))&&q.push([a,Date.now()])},true)`;

/** What a visitor did. "form" is only ever written by the server, once a form has really been accepted. */
export type VisitKind = "page" | "call" | "whatsapp" | "email" | "link" | "click" | "form";

/** One event on the wire: short keys, because this is sent from phones. */
export type WireEvent = {
    i: string; // id, made in the browser: sending the same event again updates it instead of doubling it
    k: Exclude<VisitKind, "form">;
    p: string; // page path
    a: number; // how long ago it happened, in ms (the visitor's clock may be wrong, ours isn't)
    f?: string; // page: the path they came from
    d?: number; // page: active time so far, in ms
    s?: number; // page: deepest scroll, 0–100
    l?: string; // clicks: the text of the button / link
    h?: string; // clicks: the number, address or site it goes to
    w?: string; // clicks: the part of the page it sits in
};

export type WireBatch = {
    v: string; // visitor id (this browser)
    s: string; // session id (this visit)
    r?: string; // the site they arrived from
    q?: string; // campaign parameters of the landing URL
    z?: string; // time zone
    t?: 1; // touch screen
    e: WireEvent[];
};
