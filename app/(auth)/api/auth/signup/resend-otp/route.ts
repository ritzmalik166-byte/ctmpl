/**
 * POST /api/auth/signup/resend-otp
 * Body: { signupId }
 * Resends the OTP for the current signup step (email first, then mobile).
 */
import { connectDB } from "@/database/connection";
import { PendingSignup } from "@/database/schema/PendingSignup.Schema";
import { findPendingSignup } from "@/lib/auth/pendingSignup";
import { generateOtp, hashOtp, otpExpiryDate, OTP_RESEND_COOLDOWN_MS } from "@/lib/auth/otp";
import { maskEmail, maskNumber } from "@/lib/auth/validators";
import { sendEmailOtp } from "@/lib/services/mailer";
import { sendSmsOtp } from "@/lib/services/sms";
import { fail, ok, readJson, serverError } from "@/lib/http";

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body) return fail("Invalid request body");

        await connectDB();

        const pending = await findPendingSignup(body.signupId);
        if (!pending) return fail("Signup session expired. Please sign up again.", 410, "SIGNUP_EXPIRED");

        if (pending.lastOtpSentAt && Date.now() - pending.lastOtpSentAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
            return fail("Please wait a minute before requesting another OTP", 429, "OTP_COOLDOWN");
        }

        const otp = generateOtp();
        const channel = pending.emailVerified ? "number" : "email";

        await PendingSignup.updateOne(
            { _id: pending._id },
            channel === "email"
                ? { emailOtp: hashOtp(otp, "signup-email", pending.email), emailOtpExpiry: otpExpiryDate(), emailOtpAttempts: 0, lastOtpSentAt: new Date() }
                : { numberOtp: hashOtp(otp, "signup-number", pending.number), numberOtpExpiry: otpExpiryDate(), numberOtpAttempts: 0, lastOtpSentAt: new Date() }
        );

        try {
            if (channel === "email") await sendEmailOtp(pending.email, otp, "signup", pending.name);
            else await sendSmsOtp(pending.number, otp);
        } catch (error) {
            console.error("[signup/resend-otp] send failed:", error);
            return fail("Could not send the OTP. Please try again.", 502, "OTP_SEND_FAILED");
        }

        return ok({
            message: `OTP sent to ${channel === "email" ? maskEmail(pending.email) : maskNumber(pending.number)}`,
            nextStep: channel === "email" ? "VERIFY_EMAIL" : "VERIFY_NUMBER",
        });
    } catch (error) {
        return serverError("signup/resend-otp", error);
    }
}
