/**
 * POST /api/auth/login/verify-otp  — Login step 2 of 2
 * Body: { identifier, otp }
 * Verifies the OTP and issues a 7-day JWT in an httpOnly cookie.
 */
import { NextResponse } from "next/server";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { OTP_MAX_ATTEMPTS, verifyOtpHash } from "@/lib/auth/otp";
import { isValidOtp, parseIdentifier } from "@/lib/auth/validators";
import { signAuthToken } from "@/lib/auth/jwt";
import { setAuthCookie } from "@/lib/auth/session";
import { PENDING_APPROVAL_MESSAGE, toPublicUser } from "@/lib/auth/user";
import { fail, readJson, serverError } from "@/lib/http";

const OTP_FIELDS = "+otp +otpExpiry +otpAttempts +otpChannel";

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body) return fail("Invalid request body");

        const identifier = parseIdentifier(body.identifier);
        if (!identifier) return fail("Please enter a valid email or 10-digit mobile number");
        if (!isValidOtp(body.otp)) return fail("Please enter the 6-digit OTP");

        await connectDB();

        const user = await User.findOne({ [identifier.type]: identifier.value }).select(OTP_FIELDS);
        const expectedChannel = identifier.type === "email" ? "email" : "sms";

        if (!user || !user.otp || !user.otpExpiry || user.otpChannel !== expectedChannel) {
            return fail("Invalid or expired OTP. Please log in again.", 400, "OTP_INVALID");
        }
        if (!user.isActive) {
            return fail(PENDING_APPROVAL_MESSAGE, 403, "ACCOUNT_PENDING_APPROVAL", { status: "PENDING_APPROVAL" });
        }
        if (user.otpExpiry.getTime() < Date.now()) {
            return fail("OTP has expired. Please log in again.", 400, "OTP_EXPIRED");
        }
        if ((user.otpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
            await User.updateOne({ _id: user._id }, { otp: null, otpExpiry: null, otpChannel: null });
            return fail("Too many wrong attempts. Please log in again.", 429, "OTP_LOCKED");
        }

        if (!verifyOtpHash(body.otp, `login-${expectedChannel}`, user._id.toString(), user.otp)) {
            const updated = await User.findByIdAndUpdate(
                user._id,
                { $inc: { otpAttempts: 1 } },
                { new: true, projection: { otpAttempts: 1 } }
            ).select("+otpAttempts");
            const attemptsLeft = Math.max(OTP_MAX_ATTEMPTS - (updated?.otpAttempts ?? OTP_MAX_ATTEMPTS), 0);
            return fail("Incorrect OTP", 400, "OTP_INVALID", { attemptsLeft });
        }

        // Consume the OTP atomically: only succeeds if it hasn't been used by a parallel request.
        const now = new Date();
        const verified = await User.findOneAndUpdate(
            { _id: user._id, otp: user.otp },
            {
                otp: null,
                otpExpiry: null,
                otpAttempts: 0,
                otpChannel: null,
                otpVerified: true,
                otpVerifiedAt: now,
                lastLoginAt: now,
                ...(expectedChannel === "email" ? { emailVerified: true } : { numberVerified: true }),
            },
            { new: true }
        );
        if (!verified) return fail("Invalid or expired OTP. Please log in again.", 400, "OTP_INVALID");

        const role = verified.role === "admin" ? "admin" : "editor";
        const token = await signAuthToken({ sub: verified._id.toString(), role });

        const res = NextResponse.json({
            success: true,
            message: "Login successful",
            user: toPublicUser(verified),
        });
        setAuthCookie(res, token);
        return res;
    } catch (error) {
        return serverError("login/verify-otp", error);
    }
}
