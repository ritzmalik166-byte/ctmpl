import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_TTL_MS = 10 * 60 * 1000; // OTP valid for 10 minutes
export const OTP_MAX_ATTEMPTS = 5; // wrong guesses before the OTP is burned
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // min gap between OTP sends

function getOtpSecret(): string {
    const secret = process.env.OTP_SECRET;
    if (!secret || secret.length < 32 || secret === "YOUR_RANDOM_SECRET") {
        throw new Error("OTP_SECRET must be set to a random string of at least 32 characters");
    }
    return secret;
}

/** Cryptographically secure 6-digit code. */
export function generateOtp(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/**
 * OTPs are never stored in plain text. The hash is bound to a purpose and the
 * recipient, so a code issued for one flow / address can't be replayed elsewhere.
 */
export function hashOtp(otp: string, purpose: string, recipient: string): string {
    return createHmac("sha256", getOtpSecret()).update(`${purpose}:${recipient}:${otp}`).digest("hex");
}

export function verifyOtpHash(otp: string, purpose: string, recipient: string, storedHash: string | null | undefined): boolean {
    if (!storedHash) return false;
    const a = Buffer.from(hashOtp(otp, purpose, recipient), "hex");
    const b = Buffer.from(storedHash, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
}

export function otpExpiryDate(): Date {
    return new Date(Date.now() + OTP_TTL_MS);
}
