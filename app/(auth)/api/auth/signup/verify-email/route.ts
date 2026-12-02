/**
 * POST /api/auth/signup/verify-email  — Signup step 2 of 3
 * Body: { signupId, otp }
 * Verifies the email OTP, then sends an OTP to the mobile number by SMS.
 */
import { connectDB } from "@/database/connection";
import { PendingSignup } from "@/database/schema/PendingSignup.Schema";
import { checkSignupOtp, findPendingSignup } from "@/lib/auth/pendingSignup";
import { generateOtp, hashOtp, otpExpiryDate } from "@/lib/auth/otp";
import { isValidOtp, maskNumber } from "@/lib/auth/validators";
import { sendSmsOtp } from "@/lib/services/sms";
import { fail, ok, readJson, serverError } from "@/lib/http";

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body || !isValidOtp(body.otp)) return fail("Please enter the 6-digit OTP");

        await connectDB();

        const pending = await findPendingSignup(body.signupId);
        if (!pending) return fail("Signup session expired. Please sign up again.", 410, "SIGNUP_EXPIRED");
        if (pending.emailVerified) return fail("Email is already verified", 409, "EMAIL_ALREADY_VERIFIED");

        const otpError = await checkSignupOtp(pending, "email", body.otp);
        if (otpError) return otpError;

        // Email verified → issue the mobile OTP.
        const otp = generateOtp();
        await PendingSignup.updateOne(
            { _id: pending._id },
            {
                emailVerified: true,
                emailOtp: null,
                emailOtpExpiry: null,
                numberOtp: hashOtp(otp, "signup-number", pending.number),
                numberOtpExpiry: otpExpiryDate(),
                numberOtpAttempts: 0,
                lastOtpSentAt: new Date(),
            }
        );

        try {
            await sendSmsOtp(pending.number, otp);
        } catch (error) {
            console.error("[signup/verify-email] SMS OTP failed:", error);
            return fail(
                "Email verified, but we couldn't send the SMS. Please use 'Resend OTP'.",
                502,
                "SMS_SEND_FAILED",
                { emailVerified: true, nextStep: "VERIFY_NUMBER" }
            );
        }

        return ok({
            message: `Email verified. OTP sent to ${maskNumber(pending.number)}`,
            emailVerified: true,
            nextStep: "VERIFY_NUMBER",
        });
    } catch (error) {
        return serverError("signup/verify-email", error);
    }
}
