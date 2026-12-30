import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { VISIT_KEEP_SECONDS } from "./Visit.Session.Schema";

/** One step of a visit: a page opened, a call / WhatsApp / email / other click, or a form sent. */
const visitEventSchema = new mongoose.Schema(
    {
        _id: { type: String, required: true }, // made in the browser, so a repeat updates instead of doubling
        sessionId: { type: String, required: true },
        visitorId: { type: String, required: true },
        internal: { type: Boolean, default: false },

        kind: { type: String, enum: ["page", "call", "whatsapp", "email", "link", "click", "form"], required: true },
        at: { type: Date, required: true },
        path: { type: String, required: true },

        // pages
        from: { type: String, default: "" },
        activeMs: { type: Number, default: 0 },
        depth: { type: Number, default: 0 },

        // clicks and forms
        label: { type: String, default: "" },
        target: { type: String, default: "" },
        where: { type: String, default: "" },
    },
    { versionKey: false },
);

visitEventSchema.index({ at: 1 }, { expireAfterSeconds: VISIT_KEEP_SECONDS });
visitEventSchema.index({ kind: 1, at: -1 });
visitEventSchema.index({ sessionId: 1, at: 1 });
visitEventSchema.index({ visitorId: 1, kind: 1, at: -1 });

export type VisitEventDoc = InferSchemaType<typeof visitEventSchema>;

export const VisitEvent: Model<VisitEventDoc> = (mongoose.models.VisitEvent as Model<VisitEventDoc>) || mongoose.model<VisitEventDoc>("VisitEvent", visitEventSchema);
