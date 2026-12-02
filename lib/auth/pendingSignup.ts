import "server-only";
import mongoose from "mongoose";
import { PendingSignup } from "@/database/schema/PendingSignup.Schema";
import { OTP_MAX_ATTEMPTS, verifyOtpHash } from "./otp";
import { fail } from "@/lib/http";

export async function findPendingSignup(signupId: unknown) {
    if (typeof signupId !== "string" || !mongoose.isValidObjectId(signupId)) return null;
    const pending = await PendingSignup.findById(signupId);
    if (!pending || pending.expiresAt.getTime() < Date.now()) return null;
    return pending;
}

type Channel = "email" | "number";

/**
 * Checks a signup OTP for the given channel. Returns an error response, or null on success.
 * Wrong guesses are counted; after OTP_MAX_ATTEMPTS the code is burned.
 */
export async function checkSignupOtp(
    pending: NonNullable<Awaited<ReturnType<typeof findPendingSignup>>>,
    channel: Channel,
    otp: string
) {
    const hashField = channel === "email" ? "emailOtp" : "numberOtp";
    const expiryField = channel === "email" ? "emailOtpExpiry" : "numberOtpExpiry";
    const attemptsField = channel === "email" ? "emailOtpAttempts" : "numberOtpAttempts";
    const recipient = channel === "email" ? pending.email : pending.number;

    const storedHash = pending[hashField];
    const expiry = pending[expiryField];

    if (!storedHash || !expiry || expiry.getTime() < Date.now()) {
        return fail("OTP has expired. Please request a new one.", 400, "OTP_EXPIRED");
    }
    if (pending[attemptsField] >= OTP_MAX_ATTEMPTS) {
        await PendingSignup.updateOne({ _id: pending._id }, { [hashField]: null, [expiryField]: null });
        return fail("Too many wrong attempts. Please request a new OTP.", 429, "OTP_LOCKED");
    }

    if (!verifyOtpHash(otp, `signup-${channel}`, recipient, storedHash)) {
        const updated = await PendingSignup.findByIdAndUpdate(
            pending._id,
            { $inc: { [attemptsField]: 1 } },
            { new: true, projection: { [attemptsField]: 1 } }
        );
        const attemptsLeft = Math.max(OTP_MAX_ATTEMPTS - (updated?.[attemptsField] ?? OTP_MAX_ATTEMPTS), 0);
        return fail("Incorrect OTP", 400, "OTP_INVALID", { attemptsLeft });
    }

    return null;
}
