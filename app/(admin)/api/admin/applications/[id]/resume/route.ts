/**
 * GET /api/admin/applications/:id/resume  (admin only)
 * Streams the applicant's CV (PDF). ?download=1 saves it instead of opening it.
 * Sent sandboxed (no scripts, no same-origin access) and never cached, as the
 * file came from the public.
 */
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { ResumeFile } from "@/database/schema/Resume.File.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { fail, serverError } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Application not found", 404, "NOT_FOUND");

        const application = await CareerApplication.findById(id).select("resume").lean();
        if (!application) return fail("Application not found", 404, "NOT_FOUND");
        if (!application.resume?.file) return fail("The CV file is missing.", 404, "NOT_FOUND");
        const file = await ResumeFile.findById(application.resume.file).lean();
        if (!file) return fail("The CV file is missing.", 404, "NOT_FOUND");

        const download = req.nextUrl.searchParams.get("download") === "1";
        const name = application.resume.fileName.replace(/[^\w.-]/g, "_");
        const bytes = new Uint8Array(file.data); // a copy on its own ArrayBuffer
        return new Response(bytes, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Length": String(bytes.byteLength),
                "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy": "sandbox",
            },
        });
    } catch (error) {
        return serverError("admin/applications:resume", error);
    }
}
