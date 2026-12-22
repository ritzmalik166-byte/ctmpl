import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { connectDB } from "@/database/connection";
import { VerificationCode } from "@/database/schema/Verification.Code.Schema";
import { OTP_MAX_ATTEMPTS, generateOtp, hashOtp, verifyOtpHash } from "@/lib/auth/otp";
import { sendEnquiryOtp } from "@/lib/services/mailer";
import { sendSmsOtp } from "@/lib/services/sms";
import { OTP_RESEND_SECONDS, type VerifyPurpose } from "./rules";

const CODE_TTL_MS = 10 * 60 * 1000; // a code works for 10 minutes
const TOKEN_TTL_MS = 30 * 60 * 1000; // once verified, the form has 30 minutes to be sent
const MAX_SENDS = 5; // codes per number / email before it has to wait for the record to expire

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");
const otpPurpose = (purpose: VerifyPurpose) => `enquiry-${purpose}`;

export type SendResult = { ok: true; resendIn: number; devCode?: string } | { ok: false; status: number; code: string; message: string; retryAfter?: number };

/** Sends (or re-sends) a code to the target. Waits OTP_RESEND_SECONDS between sends. */
export async function sendVerificationCode(purpose: VerifyPurpose, channel: "sms" | "email", target: string, name: string): Promise<SendResult> {
    await connectDB();
    const now = Date.now();
    const existing = await VerificationCode.findOne({ purpose, target });
    if (existing && existing.expiresAt.getTime() > now) {
        const wait = Math.ceil((existing.lastSentAt.getTime() + OTP_RESEND_SECONDS * 1000 - now) / 1000);
        if (wait > 0) return { ok: false, status: 429, code: "OTP_COOLDOWN", message: `Please wait ${wait}s before asking for another code.`, retryAfter: wait };
        if (existing.sends >= MAX_SENDS && !existing.verifiedAt) {
            const left = Math.ceil((existing.expiresAt.getTime() - now) / 60000);
            return { ok: false, status: 429, code: "OTP_LIMIT", message: `Too many codes asked for. Please try again in ${left} minutes.`, retryAfter: left * 60 };
        }
    }

    const otp = generateOtp();
    const sends = existing && existing.expiresAt.getTime() > now && !existing.verifiedAt ? existing.sends + 1 : 1;
    await VerificationCode.findOneAndUpdate(
        { purpose, target },
        { channel, codeHash: hashOtp(otp, otpPurpose(purpose), target), attempts: 0, sends, lastSentAt: new Date(now), verifiedAt: null, tokenHash: null, expiresAt: new Date(now + CODE_TTL_MS) },
        { upsert: true, setDefaultsOnInsert: true },
    );

    try {
        if (channel === "sms") await sendSmsOtp(target.replace(/^\+91/, ""), otp);
        else await sendEnquiryOtp(target, otp, purpose, name);
    } catch (error) {
        console.error(`[verify] ${channel} code failed:`, (error as Error).message);
        // in development, carry on with the code in the server log (and the response) so the forms can be tried without a gateway
        if (process.env.NODE_ENV !== "production") {
            console.info(`[verify] DEV code for ${target}: ${otp}`);
            return { ok: true, resendIn: OTP_RESEND_SECONDS, devCode: otp };
        }
        await VerificationCode.deleteOne({ purpose, target });
        return { ok: false, status: 502, code: "OTP_SEND_FAILED", message: channel === "sms" ? "We couldn't send the SMS. Please check the number and try again." : "We couldn't send the email. Please check the address and try again." };
    }
    return { ok: true, resendIn: OTP_RESEND_SECONDS };
}

export type CheckResult = { ok: true; token: string } | { ok: false; status: number; code: string; message: string };

/** Checks a code; when right, returns a token for the form to send with the enquiry. */
export async function checkVerificationCode(purpose: VerifyPurpose, target: string, code: string): Promise<CheckResult> {
    await connectDB();
    const record = await VerificationCode.findOne({ purpose, target });
    if (!record || record.expiresAt.getTime() < Date.now() || record.verifiedAt) return { ok: false, status: 400, code: "OTP_EXPIRED", message: "That code has expired. Ask for a new one." };
    if (record.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, status: 429, code: "OTP_LOCKED", message: "Too many wrong tries. Ask for a new code." };

    if (!verifyOtpHash(code, otpPurpose(purpose), target, record.codeHash)) {
        record.attempts += 1;
        await record.save();
        const left = OTP_MAX_ATTEMPTS - record.attempts;
        return left > 0
            ? { ok: false, status: 400, code: "OTP_WRONG", message: `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` }
            : { ok: false, status: 429, code: "OTP_LOCKED", message: "Too many wrong tries. Ask for a new code." };
    }

    const token = randomBytes(24).toString("base64url");
    record.verifiedAt = new Date();
    record.tokenHash = tokenHash(token);
    record.expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
    await record.save();
    return { ok: true, token };
}

/** Uses up a verification token: true when it was issued for this purpose and target and hasn't expired. */
export async function consumeVerification(purpose: VerifyPurpose, target: string, token: unknown): Promise<boolean> {
    if (typeof token !== "string" || token.length < 20 || token.length > 100) return false;
    await connectDB();
    const used = await VerificationCode.findOneAndDelete({ purpose, target, tokenHash: tokenHash(token), verifiedAt: { $ne: null }, expiresAt: { $gt: new Date() } });
    return !!used;
}
