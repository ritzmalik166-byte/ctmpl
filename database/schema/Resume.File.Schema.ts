import mongoose, { type InferSchemaType, type Model } from "mongoose";

/**
 * A CV uploaded with a career application: the PDF's bytes (up to 5 MB, well
 * under MongoDB's 16 MB document limit). Private: never linked publicly, only
 * streamed to signed-in staff by the admin API.
 */
const resumeFileSchema = new mongoose.Schema(
    {
        data: { type: Buffer, required: true },
        contentType: { type: String, enum: ["application/pdf"], default: "application/pdf" },
        fileName: { type: String, required: true, maxlength: 200 },
        size: { type: Number, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } },
);

export type ResumeFileDoc = InferSchemaType<typeof resumeFileSchema>;

export const ResumeFile: Model<ResumeFileDoc> = (mongoose.models.ResumeFile as Model<ResumeFileDoc>) || mongoose.model<ResumeFileDoc>("ResumeFile", resumeFileSchema);
