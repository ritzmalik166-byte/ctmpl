/**
 * GET /api/careers/cv/:id?sig=…  (public, but only with a valid signature)
 * The CV link sent to the CRM with each application, so the team can open it
 * there without a dashboard login. The signature is an HMAC of the id
 * (lib/enquiry/crmSync), so links can't be guessed or made for other CVs.
 */
import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { ResumeFile } from "@/database/schema/Resume.File.Schema";
import { cvSignature } from "@/lib/enquiry/crmSync";
import { fail, serverError } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
    try {
        const { id } = await params;
        const sig = req.nextUrl.searchParams.get("sig") ?? "";
        const expected = mongoose.isValidObjectId(id) ? cvSignature(id) : "";
        if (!expected || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return fail("Not found", 404, "NOT_FOUND");

        await connectDB();
        const application = await CareerApplication.findById(id).select("resume").lean();
        const file = application?.resume?.file ? await ResumeFile.findById(application.resume.file).lean() : null;
        if (!application || !file) return fail("Not found", 404, "NOT_FOUND");

        const bytes = new Uint8Array(file.data);
        return new Response(bytes, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Length": String(bytes.byteLength),
                "Content-Disposition": `inline; filename="${(application.resume?.fileName ?? "cv.pdf").replace(/[^\w.-]/g, "_")}"`,
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
                "X-Robots-Tag": "noindex, nofollow",
                "Content-Security-Policy": "sandbox",
            },
        });
    } catch (error) {
        return serverError("careers:cv", error);
    }
}
