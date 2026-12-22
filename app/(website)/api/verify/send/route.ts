/**
 * POST /api/verify/send  (public)
 * Body: { purpose: "contact" | "career", country, phone, email, name }
 * Sends a 6-digit code: by SMS to an Indian mobile, by email for UAE, UK,
 * Singapore and USA senders. One send a minute per number / email, 5 per code,
 * and 8 an hour per visitor.
 * 200 { message, channel, sentTo, resendIn }   400 { message, errors }   429 { message, retryAfter }
 */
import { connection, type NextRequest } from "next/server";
import { fail, ok, readJson, serverError } from "@/lib/http";
import { ipHash, rateLimit, waitMessage } from "@/lib/enquiry/rateLimit";
import { VERIFY_PURPOSES, checkName, maskTarget, verifyTarget, type VerifyPurpose } from "@/lib/enquiry/rules";
import { sendVerificationCode } from "@/lib/enquiry/verification";

const text = (v: unknown, max = 300) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
    await connection();
    try {
        const body = await readJson(req);
        if (!body) return fail("Send the details as JSON.", 400, "BAD_REQUEST");
        const purpose = body.purpose as VerifyPurpose;
        if (!VERIFY_PURPOSES.includes(purpose)) return fail("Unknown form.", 400, "BAD_REQUEST");

        const name = text(body.name, 80);
        const nameError = checkName(name);
        const where = verifyTarget(text(body.country, 2).toUpperCase(), text(body.phone, 30), text(body.email).toLowerCase());
        if ("error" in where || nameError) return fail("Please check the highlighted fields.", 400, "VALIDATION", { errors: { ...("error" in where ? where.error : {}), ...(nameError ? { name: nameError } : {}) } });

        const limit = await rateLimit("verify", ipHash(req), [{ max: 8, windowSeconds: 60 * 60 }]);
        if (!limit.ok) {
            const res = fail(waitMessage(limit.retryAfter), 429, "RATE_LIMITED", { retryAfter: limit.retryAfter });
            res.headers.set("Retry-After", String(limit.retryAfter));
            return res;
        }

        const sent = await sendVerificationCode(purpose, where.channel, where.target, name);
        if (!sent.ok) return fail(sent.message, sent.status, sent.code, sent.retryAfter ? { retryAfter: sent.retryAfter } : undefined);
        return ok({
            message: where.channel === "sms" ? "We've sent a code to your mobile." : "We've sent a code to your email.",
            channel: where.channel,
            sentTo: maskTarget(where.channel, where.target),
            resendIn: sent.resendIn,
            ...(sent.devCode ? { devCode: sent.devCode } : {}),
        });
    } catch (error) {
        return serverError("verify:send", error);
    }
}
