/**
 * POST /api/auth/signup/verify-number  — Signup step 3 of 3
 * Body: { signupId, otp }
 * Verifies the mobile OTP and creates the account with isActive = false.
 * The user can't use the dashboard until an admin sets isActive = true.
 */
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { PendingSignup } from "@/database/schema/PendingSignup.Schema";
import { checkSignupOtp, findPendingSignup } from "@/lib/auth/pendingSignup";
import { isValidOtp } from "@/lib/auth/validators";
import { toPublicUser } from "@/lib/auth/user";
import { fail, ok, readJson, serverError } from "@/lib/http";

export async function POST(req: Request) {
    try {
        const body = await readJson(req);
        if (!body || !isValidOtp(body.otp)) return fail("Please enter the 6-digit OTP");

        await connectDB();

        const pending = await findPendingSignup(body.signupId);
        if (!pending) return fail("Signup session expired. Please sign up again.", 410, "SIGNUP_EXPIRED");
        if (!pending.emailVerified) return fail("Please verify your email first", 409, "EMAIL_NOT_VERIFIED");

        const otpError = await checkSignupOtp(pending, "number", body.otp);
        if (otpError) return otpError;

        let user;
        try {
            user = await User.create({
                name: pending.name,
                email: pending.email,
                number: pending.number,
                password: pending.passwordHash, // already bcrypt-hashed in step 1
                emailVerified: true,
                numberVerified: true,
                role: "editor", // never trust a role from the client
                isActive: false, // admin must approve
            });
        } catch (error) {
            if ((error as { code?: number }).code === 11000) {
                await PendingSignup.deleteOne({ _id: pending._id });
                return fail("An account with this email or mobile number already exists", 409, "ACCOUNT_EXISTS");
            }
            throw error;
        }

        await PendingSignup.deleteOne({ _id: pending._id });

        return ok(
            {
                message: "Account created. Please wait until an admin approves your account.",
                status: "PENDING_APPROVAL",
                user: toPublicUser(user),
            },
            201
        );
    } catch (error) {
        return serverError("signup/verify-number", error);
    }
}
