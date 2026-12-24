/**
 * The email check behind every form on the site (contact, careers, newsletter,
 * menu letter, staff signup). Shared by the browser and the API routes, so both
 * always agree. No server-only imports here.
 */
import { isRealTld } from "./tlds";

const MAX_LENGTH = 254;
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export const EMAIL_SHAPE_ERROR = "That email doesn't look right.";

/** Common slips in the big mail domains → what was meant. */
const DOMAIN_TYPOS: Record<string, string> = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.co": "yahoo.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.co": "hotmail.com",
    "outlok.com": "outlook.com", "outlook.co": "outlook.com", "iclod.com": "icloud.com", "icloud.co": "icloud.com", "rediffmial.com": "rediffmail.com",
};

/** The everyday endings a mistyped one is matched to. */
const COMMON_TLDS = ["com", "in", "net", "org", "info", "biz"];
const TLD_TYPOS: Record<string, string> = { con: "com", cpm: "com", cim: "com", xom: "com", vom: "com", ocm: "com", cmo: "com", comm: "com", coom: "com", ner: "net", nte: "net", ogr: "org", orgg: "org" };

/** "coommmm" → "com", "innn" → "in", "con" → "com"; null when there's no obvious guess. */
function guessTld(tld: string): string | null {
    const squeezed = tld.replace(/(.)\1+/g, "$1");
    return TLD_TYPOS[tld] ?? COMMON_TLDS.find((t) => t === squeezed) ?? null;
}

/** The error to show for an email, or null when it's fine. The domain's ending has to be one that exists. */
export function checkEmail(value: string, required: boolean): string | null {
    if (!value) return required ? "Please write your email." : null;
    const [local = "", rawDomain = ""] = value.split("@");
    if (value.length > MAX_LENGTH || local.length > 64 || value.includes("..") || local.startsWith(".") || local.endsWith(".") || !EMAIL_RE.test(value)) return EMAIL_SHAPE_ERROR;

    const domain = rawDomain.toLowerCase();
    const fix = DOMAIN_TYPOS[domain];
    if (fix) return `Did you mean ${local}@${fix}?`;

    const dot = domain.lastIndexOf(".");
    const tld = domain.slice(dot + 1);
    if (!isRealTld(tld)) {
        const guess = guessTld(tld);
        if (!guess) return `".${tld.length > 12 ? `${tld.slice(0, 12)}…` : tld}" isn't a real email ending. Please check it.`;
        const meant = domain.slice(0, dot + 1) + guess;
        return `Did you mean ${local}@${DOMAIN_TYPOS[meant] ?? meant}?`;
    }
    return null;
}
