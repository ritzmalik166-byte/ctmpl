/**
 * Validation for every enquiry form on the website. Shared by the browser
 * (instant field errors) and the API routes (the real check), so both always
 * agree. No server-only imports here.
 */
import { floors } from "@/features/service-floor/constants/floors";
import { applySlip } from "@/features/careers/constants/careers.constants";

/* ---------------------------------------------------------------- the forms */

/**
 * The contact forms, by where they sit:
 *  - meeting-room: "Start a conversation" (Contact us and home page)
 *  - blog-enquiry: the clipboard beside a blog post
 *  - menu-letter:  "Letters to the editor" in the site menu
 *  - newsletter:   the blog's in-tray (email only)
 */
export const CONTACT_FORMS = ["meeting-room", "blog-enquiry", "menu-letter", "newsletter"] as const;
export type ContactForm = (typeof CONTACT_FORMS)[number];

export const CONTACT_FORM_LABELS: Record<ContactForm, string> = {
    "meeting-room": "Meeting room",
    "blog-enquiry": "Blog enquiry",
    "menu-letter": "Menu letter",
    newsletter: "Newsletter",
};

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const APPLICATION_STATUSES = ["new", "reviewing", "shortlisted", "rejected", "hired"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** The blog enquiry's "I need help with" choices: the service floors, or something else. */
export const SERVICE_OPTIONS: readonly { value: string; label: string }[] = [...floors.map((f) => ({ value: f.slug, label: f.name })), { value: "other", label: "Something else" }];

/** The careers slip's positions. */
export const POSITIONS: readonly string[] = applySlip.fields.position.options;

/* ---------------------------------------------------------------- limits */

export const LIMITS = {
    name: { min: 2, max: 80 },
    email: { max: 254 },
    message: { min: 5, max: 2000 },
    note: { max: 1500 },
    page: { max: 200 },
} as const;

/** Résumé: a PDF, up to 5 MB. */
export const RESUME_MAX_BYTES = 5 * 1024 * 1024;
export const RESUME_MAX_LABEL = "5 MB";

/* ---------------------------------------------------------------- field checks */

export type FieldErrors = Record<string, string>;

const NAME_RE = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

const text = (value: unknown) => (typeof value === "string" ? value : "").replace(/\s+/g, " ").trim();
/** Keeps line breaks (messages), drops other control characters. */
const multiline = (value: unknown) =>
    (typeof value === "string" ? value : "")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/\r\n?/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

export function checkName(value: string): string | null {
    if (!value) return "Please write your name.";
    if (value.length < LIMITS.name.min) return "Your name is too short.";
    if (value.length > LIMITS.name.max) return `Keep your name under ${LIMITS.name.max} characters.`;
    if (!NAME_RE.test(value)) return "Use letters only in your name.";
    if (value.replace(/[^\p{L}]/gu, "").length < 2) return "Your name is too short.";
    if (/(.)\1{3,}/u.test(value.replace(/\s/g, ""))) return "Please write your real name.";
    return null;
}

/** Common slips in the big mail domains → what was meant. */
const DOMAIN_TYPOS: Record<string, string> = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.co": "yahoo.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.co": "hotmail.com",
    "outlok.com": "outlook.com", "outlook.co": "outlook.com", "iclod.com": "icloud.com", "icloud.co": "icloud.com", "rediffmial.com": "rediffmail.com",
};

export function checkEmail(value: string, required: boolean): string | null {
    if (!value) return required ? "Please write your email." : null;
    const [local = "", domain = ""] = value.split("@");
    if (value.length > LIMITS.email.max || local.length > 64 || value.includes("..") || local.startsWith(".") || local.endsWith(".") || !EMAIL_RE.test(value)) return "That email doesn't look right.";
    const fix = DOMAIN_TYPOS[domain.toLowerCase()];
    if (fix) return `Did you mean ${local}@${fix}?`;
    return null;
}

/* ---------------------------------------------------------------- countries */

/**
 * The countries we take enquiries and applications from, with each one's
 * mobile number shape (the national number, without the country code).
 * India is checked by an OTP to the mobile; the others by an OTP to the email.
 */
export const COUNTRIES = [
    { code: "IN", name: "India", flag: "🇮🇳", dial: "91", mobile: /^[6-9]\d{9}$/, example: "98765 43210", digits: 10 },
    { code: "AE", name: "UAE", flag: "🇦🇪", dial: "971", mobile: /^5[0-9]\d{7}$/, example: "50 123 4567", digits: 9 },
    { code: "GB", name: "UK", flag: "🇬🇧", dial: "44", mobile: /^7\d{9}$/, example: "7400 123456", digits: 10 },
    { code: "SG", name: "Singapore", flag: "🇸🇬", dial: "65", mobile: /^[89]\d{7}$/, example: "8123 4567", digits: 8 },
    { code: "US", name: "USA", flag: "🇺🇸", dial: "1", mobile: /^[2-9]\d{2}[2-9]\d{6}$/, example: "201 555 0123", digits: 10 },
] as const;

export type CountryCode = (typeof COUNTRIES)[number]["code"];
export type Country = (typeof COUNTRIES)[number];
export const DEFAULT_COUNTRY: CountryCode = "IN";

export const getCountry = (code: string | null | undefined): Country | undefined => COUNTRIES.find((c) => c.code === code);

/** How a country's sender proves it's them: India by SMS to the mobile, the rest by email. */
export const verifyChannel = (code: CountryCode): "sms" | "email" => (code === "IN" ? "sms" : "email");

/** The national number typed in, without spaces, dashes, brackets, a leading 0 or the country's own code. */
export function nationalDigits(country: Country, value: string): string {
    let digits = value.replace(/[\s().-]/g, "");
    if (digits.startsWith("+")) digits = digits.slice(1).startsWith(country.dial) ? digits.slice(1 + country.dial.length) : digits.slice(1);
    else if (digits.startsWith("00" + country.dial)) digits = digits.slice(2 + country.dial.length);
    else if (digits.length === country.digits + country.dial.length && digits.startsWith(country.dial)) digits = digits.slice(country.dial.length);
    if (digits.startsWith("0") && digits.length === country.digits + 1) digits = digits.slice(1);
    return digits;
}

/** A mobile number for that country → "+<dial><number>", or null if it isn't one. */
export function phoneFor(code: string, value: string): string | null {
    const country = getCountry(code);
    if (!country) return null;
    const digits = nationalDigits(country, value);
    return /^\d+$/.test(digits) && country.mobile.test(digits) ? `+${country.dial}${digits}` : null;
}

/**
 * A phone typed in one box (blog enquiry, menu letter): an Indian mobile
 * (98765 43210, 098765 43210, +91 98765 43210) or a +code number from one of
 * the other countries. Returns "+<dial><number>", or null.
 */
export function normalizePhone(value: string): string | null {
    const compact = value.replace(/[\s().-]/g, "");
    if (!compact.startsWith("+") && !compact.startsWith("00")) return phoneFor("IN", compact);
    const digits = compact.replace(/^(\+|00)/, "");
    // longest dial code first (971 before 91 before 1)
    for (const c of [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length)) if (digits.startsWith(c.dial)) return phoneFor(c.code, `+${digits}`);
    return null;
}

export function checkPhone(value: string, required: boolean): string | null {
    if (!value) return required ? "Please write your phone number." : null;
    if (normalizePhone(value)) return null;
    return /^\+/.test(value.trim()) ? "We take numbers from India, UAE, UK, Singapore and the USA only." : "A 10-digit mobile number, please (or + country code).";
}

/** Phone checked against the country picked beside it. */
export function checkCountryPhone(code: string, value: string): string | null {
    const country = getCountry(code);
    if (!country) return "Pick your country.";
    if (!value.trim()) return "Please write your phone number.";
    const digits = nationalDigits(country, value);
    if (!/^\d+$/.test(digits)) return "Use digits only in the phone number.";
    if (digits.length !== country.digits) return `Mobile numbers in ${country.name} have ${country.digits} digits (e.g. ${country.example}).`;
    return country.mobile.test(digits) ? null : `That isn't a mobile number in ${country.name} (e.g. ${country.example}).`;
}

export function checkMessage(value: string, required: boolean, max: number = LIMITS.message.max): string | null {
    if (!value) return required ? "Please tell us a little about it." : null;
    if (required && value.length < LIMITS.message.min) return "A few more words, please.";
    if (value.length > max) return `Keep it under ${max} characters (now ${value.length}).`;
    return null;
}

/* ---------------------------------------------------------------- contact forms */

export type ContactInput = { name: string; country: string; phone: string; email: string; service: string; message: string };

/**
 * Which fields each form asks for. `contact`: needs a phone or an email (either
 * will do). `country`: the phone is typed beside a country picker, and the
 * sender is verified by OTP (see VERIFIED_FORMS).
 */
const CONTACT_RULES: Record<Exclude<ContactForm, "newsletter">, { phone: boolean; email: boolean; message: boolean; service: boolean; contact?: boolean; country?: boolean }> = {
    "meeting-room": { phone: true, email: true, message: true, service: false, country: true },
    "blog-enquiry": { phone: true, email: false, message: false, service: true },
    "menu-letter": { phone: false, email: false, message: true, service: false, contact: true },
};

export function cleanContact(input: Record<string, unknown>): ContactInput {
    return {
        name: text(input.name),
        country: text(input.country).toUpperCase(),
        phone: text(input.phone),
        email: text(input.email).toLowerCase(),
        service: text(input.service),
        message: multiline(input.message),
    };
}

/** Field errors for a contact form (empty when it's fine). */
export function validateContact(form: Exclude<ContactForm, "newsletter">, data: ContactInput): FieldErrors {
    const rules = CONTACT_RULES[form];
    const errors: FieldErrors = {};
    const put = (field: string, error: string | null) => void (error && (errors[field] = error));

    put("name", checkName(data.name));
    put("phone", rules.country ? checkCountryPhone(data.country, data.phone) : checkPhone(data.phone, rules.phone));
    put("email", checkEmail(data.email, rules.email));
    if (rules.contact && !data.phone && !data.email && !errors.phone && !errors.email) errors.phone = "Leave a phone number or an email.";
    if (rules.service) {
        if (!data.service) errors.service = "Pick what you need help with.";
        else if (!SERVICE_OPTIONS.some((o) => o.value === data.service)) errors.service = "Pick one of the services.";
    }
    put("message", checkMessage(data.message, rules.message));
    return errors;
}

/* ---------------------------------------------------------------- newsletter */

export function validateNewsletter(email: string): FieldErrors {
    if (!email) return { email: "Your email first, please!" };
    const error = checkEmail(email, true);
    if (!error) return {};
    return { email: error.startsWith("Did you mean") ? error : "Hmm, that doesn't look like an email yet." };
}

/* ---------------------------------------------------------------- careers */

export type ApplicationInput = { name: string; country: string; phone: string; email: string; position: string; note: string };

export function cleanApplication(input: Record<string, unknown>): ApplicationInput {
    return {
        name: text(input.name),
        country: text(input.country).toUpperCase(),
        phone: text(input.phone),
        email: text(input.email).toLowerCase(),
        position: text(input.position),
        note: multiline(input.note),
    };
}

export function validateApplication(data: ApplicationInput): FieldErrors {
    const errors: FieldErrors = {};
    const put = (field: string, error: string | null) => void (error && (errors[field] = error));
    put("name", checkName(data.name));
    put("phone", checkCountryPhone(data.country, data.phone));
    put("email", checkEmail(data.email, true));
    if (!data.position) errors.position = "Pick the position you want.";
    else if (!POSITIONS.includes(data.position)) errors.position = "Pick one of the positions.";
    put("note", checkMessage(data.note, false, LIMITS.note.max));
    return errors;
}

/** What can be checked about the résumé before it's read: there, a .pdf, not empty, not over 5 MB. */
export function checkResumeMeta(file: { name: string; size: number; type?: string } | null | undefined): string | null {
    if (!file || !file.name) return "Attach your CV as a PDF.";
    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) return "Your CV must be a PDF file.";
    if (file.size === 0) return "That file is empty.";
    if (file.size > RESUME_MAX_BYTES) return `Your CV is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${RESUME_MAX_LABEL}.`;
    return null;
}

/* ---------------------------------------------------------------- verification */

/** The forms whose sender proves their number / email with a one-time code first. */
export const VERIFY_PURPOSES = ["contact", "career"] as const;
export type VerifyPurpose = (typeof VERIFY_PURPOSES)[number];
export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 60;

/**
 * Where the code goes for a sender: India → their mobile by SMS, the other
 * countries → their email. Returns the target, or the field error to show.
 */
export function verifyTarget(country: string, phone: string, email: string): { channel: "sms" | "email"; target: string } | { error: Record<string, string> } {
    const c = getCountry(country);
    if (!c) return { error: { phone: "We take enquiries from India, UAE, UK, Singapore and the USA only." } };
    const phoneError = checkCountryPhone(c.code, phone);
    if (phoneError) return { error: { phone: phoneError } };
    if (verifyChannel(c.code) === "sms") return { channel: "sms", target: phoneFor(c.code, phone)! };
    const emailError = checkEmail(email, true);
    if (emailError) return { error: { email: emailError } };
    return { channel: "email", target: email.trim().toLowerCase() };
}

/** "+919876543210" → "+91 98•••••210", "vikram@company.com" → "vi••••@company.com" (where the code went). */
export function maskTarget(channel: "sms" | "email", target: string): string {
    if (channel === "sms") return `${target.slice(0, -8)} ${target.slice(-8, -6)}•••••${target.slice(-3)}`;
    const [user, domain] = target.split("@");
    return `${user.slice(0, 2)}${"•".repeat(Math.max(2, Math.min(6, user.length - 2)))}@${domain}`;
}

/** "+919876543210" → "+91 98765 43210" (display). */
export function formatPhone(value: string): string {
    const m = value.match(/^\+91(\d{5})(\d{5})$/);
    if (m) return `+91 ${m[1]} ${m[2]}`;
    const c = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((x) => value.startsWith(`+${x.dial}`));
    return c ? `+${c.dial} ${value.slice(c.dial.length + 1)}` : value;
}

/** The country a stored "+<dial>…" number belongs to. */
export const countryOfPhone = (value: string): Country | undefined => [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => value.startsWith(`+${c.dial}`));
