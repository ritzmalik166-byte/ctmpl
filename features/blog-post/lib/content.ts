import type { TocItem } from "../types";

/** Plain text of some HTML (tags dropped, common entities decoded). */
export function htmlToText(html: string) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/** Reading time in minutes (about 220 words a minute, at least 1). */
export function readMinutes(html: string) {
  const text = htmlToText(html);
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 220));
}

const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "section";

/**
 * Gives every h2 and h3 in the story an id (keeping one the editor set) and
 * lists them for "On this page". Ids are unique within the story.
 */
export function withHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs: string | undefined, inner: string) => {
    const text = htmlToText(inner);
    if (!text) return match;
    const existing = attrs?.match(/\sid=["']([^"']+)["']/i)?.[1];
    let id = existing ?? slugifyHeading(text);
    if (!existing) {
      const base = id;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    }
    used.add(id);
    toc.push({ id, text, level: level === "2" ? 2 : 3 });
    const rest = (attrs ?? "").replace(/\sid=["'][^"']*["']/i, "");
    return `<h${level} id="${id}"${rest}>${inner}</h${level}>`;
  });
  return { html: out, toc };
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
/** "4 Dec 2026" */
export const formatPostDate = (iso: string) => dateFmt.format(new Date(iso));

/** The public site address, for canonical links, share links and structured data. */
export function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || "https://www.creativethinksmedia.com";
}

/** Absolute URL for a path or an already absolute URL. */
export const absolute = (url: string) => (url.startsWith("/") ? `${siteOrigin()}${url}` : url);
