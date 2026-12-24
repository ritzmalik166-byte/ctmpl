/**
 * POST /api/auth/signup  — Signup step 1 of 3
 * Body: { name, email, number, password }
 * Validates details, stores a temporary signup and emails an OTP.
 * Returns { signupId } which the next steps need.
 */
import bcrypt from "bcryptjs";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { PendingSignup } from "@/database/schema/PendingSignup.Schema";
import { generateOtp, hashOtp, otpExpiryDate, OTP_RESEND_COOLDOWN_MS } from "@/lib/auth/otp";
import { maskEmail, normalizeEmail, normalizeNumber, validateName, validatePassword } from "@/lib/auth/validators";
import { checkEmail } from "@/lib/validation/email";
import { sendEmailOtp } from "@/lib/services/mailer";
import { fail, ok, readJson, serverError } from "@/lib/http";

const PENDING_SIGNUP_TTL_MS = 30 * 60 * 1000; // whole signup must finish within 30 min
const BCRYPT_ROUNDS = 12;

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body) return fail("Invalid request body");

        const name = validateName(body.name);
        const email = normalizeEmail(body.email);
        const number = normalizeNumber(body.number);
        const passwordError = validatePassword(body.password);

        if (!name) return fail("Please enter a valid name (2–100 characters)");
        if (!email) return fail("Please enter a valid email address");
        const emailError = checkEmail(email, true);
        if (emailError) return fail(emailError);
        if (!number) return fail("Please enter a valid 10-digit mobile number");
        if (passwordError) return fail(passwordError);

        await connectDB();

        const existing = await User.findOne({ $or: [{ email }, { number }] }).select("email number").lean();
        if (existing) {
            const field = existing.email === email ? "email" : "mobile number";
            return fail(`An account with this ${field} already exists`, 409, "ACCOUNT_EXISTS");
        }

        const previous = await PendingSignup.findOne({ email }).select("lastOtpSentAt").lean();
        if (previous?.lastOtpSentAt && Date.now() - previous.lastOtpSentAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
            return fail("Please wait a minute before requesting another OTP", 429, "OTP_COOLDOWN");
        }
        // Start fresh: drop any earlier unfinished signup for this email / number.
        await PendingSignup.deleteMany({ $or: [{ email }, { number }] });

        const otp = generateOtp();
        const pending = await PendingSignup.create({
            name,
            email,
            number,
            passwordHash: await bcrypt.hash(body.password as string, BCRYPT_ROUNDS),
            emailOtp: hashOtp(otp, "signup-email", email),
            emailOtpExpiry: otpExpiryDate(),
            lastOtpSentAt: new Date(),
            expiresAt: new Date(Date.now() + PENDING_SIGNUP_TTL_MS),
        });

        try {
            await sendEmailOtp(email, otp, "signup", name);
        } catch (error) {
            await PendingSignup.deleteOne({ _id: pending._id });
            console.error("[signup] email OTP failed:", error);
            return fail("Could not send the verification email. Please try again.", 502, "EMAIL_SEND_FAILED");
        }

        return ok(
            {
                message: `OTP sent to ${maskEmail(email)}`,
                signupId: pending._id.toString(),
                nextStep: "VERIFY_EMAIL",
            },
            201
        );
    } catch (error) {
        return serverError("signup", error);
    }
}
