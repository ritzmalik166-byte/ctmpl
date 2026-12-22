/**
 * GET    /api/admin/enquiries/:id                                   → one enquiry
 * PATCH  /api/admin/enquiries/:id   Body: { status?, adminNote? }   → update it
 *                                   Body: { syncCrm: true }          → send it to the CRM again
 * DELETE /api/admin/enquiries/:id                                   → delete it
 * Admin only.
 */
import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { Enquiry } from "@/database/schema/Enquiry.Tracker.Schema";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { toPublicEnquiry } from "@/lib/enquiry/admin";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/enquiry/rules";
import { fail, ok, readJson, serverError } from "@/lib/http";
import { syncEnquiryToCrm } from "@/lib/enquiry/crmSync";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Enquiry not found", 404, "NOT_FOUND");
        const enquiry = await Enquiry.findById(id).populate("handledBy", "name").lean();
        if (!enquiry) return fail("Enquiry not found", 404, "NOT_FOUND");
        return ok({ enquiry: toPublicEnquiry(enquiry) });
    } catch (error) {
        return serverError("admin/enquiries:get", error);
    }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Enquiry not found", 404, "NOT_FOUND");

        const body = await readJson(req);
        if (!body) return fail("Send { status, adminNote }");
        if (body.syncCrm === true) {
            const outcome = await syncEnquiryToCrm(id);
            const fresh = await Enquiry.findById(id).populate("handledBy", "name").lean();
            if (!fresh) return fail("Not found", 404, "NOT_FOUND");
            if (outcome !== "sent") return fail(outcome === "skipped" ? "The CRM isn't set up (CRM_LEADS_URL / CRM_API_KEY)." : `The CRM didn't take it: ${fresh.crm?.error ?? "unknown error"}`, 502, "CRM_FAILED", { enquiry: toPublicEnquiry(fresh) });
            return ok({ message: "Sent to the CRM.", enquiry: toPublicEnquiry(fresh) });
        }
        const update: Record<string, unknown> = { handledBy: guard.adminId };
        if (body.status !== undefined) {
            if (!ENQUIRY_STATUSES.includes(body.status as EnquiryStatus)) return fail("Unknown status.", 400, "VALIDATION");
            update.status = body.status;
        }
        if (body.adminNote !== undefined) {
            if (typeof body.adminNote !== "string") return fail("The note must be text.", 400, "VALIDATION");
            if (body.adminNote.length > 2000) return fail("Keep the note under 2000 characters.", 400, "VALIDATION");
            update.adminNote = body.adminNote.trim();
        }
        if (Object.keys(update).length === 1) return fail("Nothing to update.");

        const enquiry = await Enquiry.findByIdAndUpdate(id, update, { new: true, runValidators: true }).populate("handledBy", "name").lean();
        if (!enquiry) return fail("Enquiry not found", 404, "NOT_FOUND");
        return ok({ message: "Enquiry updated", enquiry: toPublicEnquiry(enquiry) });
    } catch (error) {
        return serverError("admin/enquiries:update", error);
    }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireAdmin(req);
        if (!guard.ok) return guard.response;
        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) return fail("Enquiry not found", 404, "NOT_FOUND");
        const enquiry = await Enquiry.findByIdAndDelete(id).lean();
        if (!enquiry) return fail("Enquiry not found", 404, "NOT_FOUND");
        return ok({ message: "Enquiry deleted", id });
    } catch (error) {
        return serverError("admin/enquiries:delete", error);
    }
}
