/**
 * POST /api/verify/check  (public)
 * Body: { purpose, country, phone, email, code }
 * Checks the code sent by /api/verify/send. Right: { token } for the form to
 * send with the enquiry / application (good for 30 minutes, once). 5 wrong
 * tries burn the code; 20 checks an hour per visitor.
 */
import { connection, type NextRequest } from "next/server";
import { fail, ok, readJson, serverError } from "@/lib/http";
import { ipHash, rateLimit, waitMessage } from "@/lib/enquiry/rateLimit";
import { OTP_LENGTH, VERIFY_PURPOSES, verifyTarget, type VerifyPurpose } from "@/lib/enquiry/rules";
import { checkVerificationCode } from "@/lib/enquiry/verification";

const text = (v: unknown, max = 300) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
    await connection();
    try {
        const body = await readJson(req);
        if (!body) return fail("Send the details as JSON.", 400, "BAD_REQUEST");
        const purpose = body.purpose as VerifyPurpose;
        if (!VERIFY_PURPOSES.includes(purpose)) return fail("Unknown form.", 400, "BAD_REQUEST");

        const code = text(body.code, 10).replace(/\D/g, "");
        if (code.length !== OTP_LENGTH) return fail(`Enter the ${OTP_LENGTH}-digit code.`, 400, "VALIDATION", { errors: { code: `Enter the ${OTP_LENGTH}-digit code.` } });

        const where = verifyTarget(text(body.country, 2).toUpperCase(), text(body.phone, 30), text(body.email).toLowerCase());
        if ("error" in where) return fail("Please check the highlighted fields.", 400, "VALIDATION", { errors: where.error });

        const limit = await rateLimit("verify-check", ipHash(req), [{ max: 20, windowSeconds: 60 * 60 }]);
        if (!limit.ok) return fail(waitMessage(limit.retryAfter), 429, "RATE_LIMITED", { retryAfter: limit.retryAfter });

        const result = await checkVerificationCode(purpose, where.target, code);
        if (!result.ok) return fail(result.message, result.status, result.code, { errors: { code: result.message } });
        return ok({ message: "Verified.", token: result.token });
    } catch (error) {
        return serverError("verify:check", error);
    }
}
