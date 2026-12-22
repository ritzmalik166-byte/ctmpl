/**
 * GET    /api/admin/applications/:id                                   → one application
 * PATCH  /api/admin/applications/:id   Body: { status?, adminNote? }   → update it
 *                                   Body: { syncCrm: true }          → send it to the CRM again
 * DELETE /api/admin/applications/:id                                   → delete it and its CV
 * Admin only.
 */
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { CareerApplication } from "@/database/schema/Career.Application.Schema";
import { ResumeFile } from "@/database/schema/Resume.File.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { toPublicApplication } from "@/lib/enquiry/admin";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/enquiry/rules";
import { fail, ok, readJson, serverError } from "@/lib/http";
import { syncApplicationToCrm } from "@/lib/enquiry/crmSync";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Application not found", 404, "NOT_FOUND");
        const application = await CareerApplication.findById(id).populate("handledBy", "name").lean();
        if (!application) return fail("Application not found", 404, "NOT_FOUND");
        return ok({ application: toPublicApplication(application) });
    } catch (error) {
        return serverError("admin/applications:get", error);
    }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Application not found", 404, "NOT_FOUND");

        const body = await readJson(req);
        if (!body) return fail("Send { status, adminNote }");
        if (body.syncCrm === true) {
            const outcome = await syncApplicationToCrm(id);
            const fresh = await CareerApplication.findById(id).populate("handledBy", "name").lean();
            if (!fresh) return fail("Not found", 404, "NOT_FOUND");
            if (outcome !== "sent") return fail(outcome === "skipped" ? "The CRM isn't set up (CRM_LEADS_URL / CRM_API_KEY)." : `The CRM didn't take it: ${fresh.crm?.error ?? "unknown error"}`, 502, "CRM_FAILED", { application: toPublicApplication(fresh) });
            return ok({ message: "Sent to the CRM.", application: toPublicApplication(fresh) });
        }
        const update: Record<string, unknown> = { handledBy: guard.adminId };
        if (body.status !== undefined) {
            if (!APPLICATION_STATUSES.includes(body.status as ApplicationStatus)) return fail("Unknown status.", 400, "VALIDATION");
            update.status = body.status;
        }
        if (body.adminNote !== undefined) {
            if (typeof body.adminNote !== "string") return fail("The note must be text.", 400, "VALIDATION");
            if (body.adminNote.length > 2000) return fail("Keep the note under 2000 characters.", 400, "VALIDATION");
            update.adminNote = body.adminNote.trim();
        }
        if (Object.keys(update).length === 1) return fail("Nothing to update.");

        const application = await CareerApplication.findByIdAndUpdate(id, update, { new: true, runValidators: true }).populate("handledBy", "name").lean();
        if (!application) return fail("Application not found", 404, "NOT_FOUND");
        return ok({ message: "Application updated", application: toPublicApplication(application) });
    } catch (error) {
        return serverError("admin/applications:update", error);
    }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Application not found", 404, "NOT_FOUND");
        const application = await CareerApplication.findByIdAndDelete(id).lean();
        if (!application) return fail("Application not found", 404, "NOT_FOUND");
        if (application.resume?.file) await ResumeFile.deleteOne({ _id: application.resume.file });
        return ok({ message: "Application deleted", id });
    } catch (error) {
        return serverError("admin/applications:delete", error);
    }
}
