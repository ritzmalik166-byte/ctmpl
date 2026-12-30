import "server-only";

/** Reads a visitor's device, place and source from what the request already carries. No outside lookups. */

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|curl|wget|python|axios|node-fetch|monitor|uptime/i.test(ua);

export function readDevice(ua: string, touch: boolean) {
    const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch); // iPads call themselves Macs
    const android = /Android/.test(ua);
    const device: "mobile" | "tablet" | "desktop" = ipad || /Tablet/i.test(ua) || (android && !/Mobile/.test(ua)) ? "tablet" : /Mobi|iPhone|iPod/.test(ua) ? "mobile" : "desktop";
    const os = ipad ? "iPadOS" : /iPhone|iPod/.test(ua) ? "iOS" : android ? "Android" : /Windows/.test(ua) ? "Windows" : /Macintosh/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "";
    const browser = /Instagram/.test(ua) ? "Instagram app"
        : /FBAN|FBAV/.test(ua) ? "Facebook app"
        : /LinkedInApp/.test(ua) ? "LinkedIn app"
        : /Edg/.test(ua) ? "Edge"
        : /OPR|Opera/.test(ua) ? "Opera"
        : /SamsungBrowser/.test(ua) ? "Samsung Internet"
        : /Firefox|FxiOS/.test(ua) ? "Firefox"
        : /Chrome|CriOS/.test(ua) ? "Chrome"
        : /Safari/.test(ua) ? "Safari"
        : "";
    return { device, os, browser };
}

const ZONE_COUNTRY: Record<string, string> = {
    "Asia/Kolkata": "India",
    "Asia/Calcutta": "India",
    "Asia/Dubai": "United Arab Emirates",
    "Europe/London": "United Kingdom",
    "Asia/Singapore": "Singapore",
};

/** "Noida, India" when the hosting tells us; otherwise the country (or city) of the device's time zone. */
export function readPlace(headers: Headers, zone: string): string {
    const code = headers.get("x-vercel-ip-country") || headers.get("cf-ipcountry") || "";
    if (/^[A-Z]{2}$/.test(code) && code !== "XX") {
        let city = headers.get("x-vercel-ip-city") || headers.get("cf-ipcity") || "";
        try {
            city = decodeURIComponent(city);
        } catch {
            /* not encoded */
        }
        const country = new Intl.DisplayNames("en", { type: "region" }).of(code) ?? code;
        return (city ? `${city}, ${country}` : country).slice(0, 80);
    }
    return ZONE_COUNTRY[zone] ?? (/^[A-Za-z_]+\/[A-Za-z_/+-]+$/.test(zone) ? zone.split("/").pop()!.replace(/_/g, " ").slice(0, 80) : "");
}

const SITES: [RegExp, string][] = [
    [/(^|\.)google\./, "Google search"],
    [/(^|\.)bing\.com$/, "Bing search"],
    [/duckduckgo\.com$/, "DuckDuckGo search"],
    [/(^|\.)yahoo\./, "Yahoo search"],
    [/instagram\.com$/, "Instagram"],
    [/(facebook\.com|fb\.me)$/, "Facebook"],
    [/(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
    [/(youtube\.com|youtu\.be)$/, "YouTube"],
    [/(^|\.)(x\.com|t\.co|twitter\.com)$/, "X (Twitter)"],
    [/whatsapp\.com$/, "WhatsApp"],
    [/(chatgpt\.com|openai\.com)$/, "ChatGPT"],
    [/perplexity\.ai$/, "Perplexity"],
];

/** Where the visit came from, in plain words. Campaign tags win over the referring site. */
export function readSource(referrer: string, query: string): { source: string; campaign: string } {
    const q = new URLSearchParams(query);
    const campaign = (q.get("utm_campaign") ?? "").slice(0, 80);
    const tagged = (q.get("utm_source") ?? "").trim().slice(0, 40);
    if (tagged) {
        const medium = (q.get("utm_medium") ?? "").trim().slice(0, 40);
        return { source: medium ? `${tagged} / ${medium}` : tagged, campaign };
    }
    if (q.has("gclid") || q.has("gbraid") || q.has("wbraid")) return { source: "Google Ads", campaign };
    if (q.has("msclkid")) return { source: "Microsoft Ads", campaign };
    const host = referrer.toLowerCase();
    const site = SITES.find(([rx]) => rx.test(host))?.[1];
    if (site) return { source: site, campaign };
    if (q.has("fbclid")) return { source: "Facebook", campaign };
    return { source: /^[a-z0-9.-]+(:\d+)?$/.test(host) ? host.replace(/^www\./, "").slice(0, 80) : "Direct", campaign };
}
