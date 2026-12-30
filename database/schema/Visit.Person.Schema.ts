import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { VISIT_KEEP_SECONDS } from "./Visit.Session.Schema";

/**
 * A visitor who told us who they are by sending a form. Holds only the link to
 * the enquiry / application; the name is read from there, so deleting the
 * enquiry makes the visitor anonymous again.
 */
const visitPersonSchema = new mongoose.Schema(
    {
        _id: { type: String, required: true }, // visitorId
        enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry", default: null },
        applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "CareerApplication", default: null },
        updatedAt: { type: Date, default: Date.now },
    },
    { versionKey: false },
);

visitPersonSchema.index({ updatedAt: 1 }, { expireAfterSeconds: VISIT_KEEP_SECONDS });

export type VisitPersonDoc = InferSchemaType<typeof visitPersonSchema>;

export const VisitPerson: Model<VisitPersonDoc> = (mongoose.models.VisitPerson as Model<VisitPersonDoc>) || mongoose.model<VisitPersonDoc>("VisitPerson", visitPersonSchema);
