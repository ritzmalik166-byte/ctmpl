const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt ignores bytes beyond 72

export function normalizeEmail(value: unknown): string | null {
    if (typeof value !== "string") return null;
    const email = value.trim().toLowerCase();
    return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

/** Accepts "9876543210", "+91 98765 43210", "09876543210" → "9876543210". */
export function normalizeNumber(value: unknown): string | null {
    if (typeof value !== "string" && typeof value !== "number") return null;
    let digits = String(value).replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return INDIAN_MOBILE_RE.test(digits) ? digits : null;
}

export function validatePassword(value: unknown): string | null {
    if (typeof value !== "string") return "Password is required";
    if (value.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
    if (Buffer.byteLength(value, "utf8") > PASSWORD_MAX_LENGTH) return "Password is too long";
    return null;
}

export function validateName(value: unknown): string | null {
    if (typeof value !== "string") return null;
    const name = value.trim();
    return name.length >= 2 && name.length <= 100 ? name : null;
}

export function isValidOtp(value: unknown): value is string {
    return typeof value === "string" && /^\d{6}$/.test(value);
}

/** Login identifier: anything with "@" is treated as email, otherwise mobile number. */
export function parseIdentifier(
    value: unknown
): { type: "email"; value: string } | { type: "number"; value: string } | null {
    if (typeof value !== "string" || !value.trim()) return null;
    if (value.includes("@")) {
        const email = normalizeEmail(value);
        return email ? { type: "email", value: email } : null;
    }
    const number = normalizeNumber(value);
    return number ? { type: "number", value: number } : null;
}

export function maskEmail(email: string): string {
    const [user, domain] = email.split("@");
    const visible = user.slice(0, 2);
    return `${visible}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
}

export function maskNumber(number: string): string {
    return `${"*".repeat(number.length - 4)}${number.slice(-4)}`;
}
