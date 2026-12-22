import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { APPLICATION_STATUSES } from "@/lib/enquiry/rules";

/**
 * An application from the careers page's slip. The CV (a PDF) is kept in its
 * own collection (ResumeFile) so lists never load the file; it's only served
 * to signed-in staff (GET /api/admin/applications/:id/resume).
 */
const applicationSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        country: { type: String, trim: true, maxlength: 2, default: "IN" },
        phone: { type: String, required: true, trim: true, maxlength: 20 },
        email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
        position: { type: String, required: true, trim: true, maxlength: 100 },
        note: { type: String, maxlength: 1500, default: "" },

        resume: {
            file: { type: mongoose.Schema.Types.ObjectId, ref: "ResumeFile", required: true },
            fileName: { type: String, required: true, maxlength: 200 },
            size: { type: Number, required: true },
        },

        // the sender proved this by a one-time code: "sms" (Indian mobile) or "email" (other countries)
        verifiedBy: { type: String, enum: ["sms", "email", null], default: null },

        // the copy sent to the RMW CRM
        crm: {
            status: { type: String, enum: ["pending", "sent", "failed", "skipped"], default: "pending" },
            leadId: { type: String, default: null },
            error: { type: String, default: null },
            attempts: { type: Number, default: 0 },
            sentAt: { type: Date, default: null },
        },

        status: { type: String, enum: APPLICATION_STATUSES, default: "new" },
        adminNote: { type: String, maxlength: 2000, default: "" },
        handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

        page: { type: String, trim: true, maxlength: 200, default: "" },
        ipHash: { type: String, default: "", select: false },
        userAgent: { type: String, maxlength: 300, default: "" },
    },
    { timestamps: true },
);

applicationSchema.index({ createdAt: -1 });
applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ position: 1 });

export type ApplicationDoc = InferSchemaType<typeof applicationSchema>;

export const CareerApplication: Model<ApplicationDoc> =
    (mongoose.models.CareerApplication as Model<ApplicationDoc>) || mongoose.model<ApplicationDoc>("CareerApplication", applicationSchema);
