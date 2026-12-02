/**
 * POST /api/auth/login  — Login step 1 of 2
 * Body: { identifier, password }   identifier = email OR mobile number
 *
 * 1. Checks the password (bcrypt).
 * 2. Checks isActive BEFORE sending any OTP — inactive users get 403 ACCOUNT_PENDING_APPROVAL.
 * 3. Sends the OTP by email (nodemailer) or SMS depending on what the user typed.
 */
import bcrypt from "bcryptjs";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { generateOtp, hashOtp, otpExpiryDate, OTP_RESEND_COOLDOWN_MS, OTP_TTL_MS } from "@/lib/auth/otp";
import { maskEmail, maskNumber, parseIdentifier } from "@/lib/auth/validators";
import { PENDING_APPROVAL_MESSAGE } from "@/lib/auth/user";
import { sendEmailOtp } from "@/lib/services/mailer";
import { sendSmsOtp } from "@/lib/services/sms";
import { fail, ok, readJson, serverError } from "@/lib/http";

// Compared against when the user doesn't exist, so response time doesn't reveal valid accounts.
const DUMMY_HASH = "$2b$12$iAx2rjWvWFftp8u/kSd7ae55TxQZ/0zkaLTYsZCaGm/9t2TCF5dIK";

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body) return fail("Invalid request body");

        const identifier = parseIdentifier(body.identifier);
        const password = typeof body.password === "string" ? body.password : "";
        if (!identifier) return fail("Please enter a valid email or 10-digit mobile number");
        if (!password) return fail("Please enter your password");

        await connectDB();

        const user = await User.findOne({ [identifier.type]: identifier.value }).select("+password +otpExpiry");
        const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

        if (!user || !passwordOk) {
            return fail("Invalid credentials", 401, "INVALID_CREDENTIALS");
        }

        // Account not approved yet → no OTP, show the "waiting for admin" page.
        if (!user.isActive) {
            return fail(PENDING_APPROVAL_MESSAGE, 403, "ACCOUNT_PENDING_APPROVAL", { status: "PENDING_APPROVAL" });
        }

        // Rate-limit OTP sends (otpExpiry - TTL = when the last OTP was sent).
        if (user.otpExpiry && Date.now() - (user.otpExpiry.getTime() - OTP_TTL_MS) < OTP_RESEND_COOLDOWN_MS) {
            return fail("Please wait a minute before requesting another OTP", 429, "OTP_COOLDOWN");
        }

        const channel = identifier.type === "email" ? "email" : "sms";
        const otp = generateOtp();

        await User.updateOne(
            { _id: user._id },
            {
                otp: hashOtp(otp, `login-${channel}`, user._id.toString()),
                otpExpiry: otpExpiryDate(),
                otpAttempts: 0,
                otpChannel: channel,
                otpVerified: false,
            }
        );

        try {
            if (channel === "email") await sendEmailOtp(user.email, otp, "login", user.name);
            else await sendSmsOtp(user.number, otp);
        } catch (error) {
            await User.updateOne({ _id: user._id }, { otp: null, otpExpiry: null, otpChannel: null });
            console.error("[login] OTP send failed:", error);
            return fail("Could not send the OTP. Please try again.", 502, "OTP_SEND_FAILED");
        }

        return ok({
            message: `OTP sent to ${channel === "email" ? maskEmail(user.email) : maskNumber(user.number)}`,
            channel,
            nextStep: "VERIFY_OTP",
        });
    } catch (error) {
        return serverError("login", error);
    }
}
