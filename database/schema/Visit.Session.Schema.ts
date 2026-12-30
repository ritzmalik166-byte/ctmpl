import mongoose, { type InferSchemaType, type Model } from "mongoose";

/** Visits are kept for 13 months, enough to compare a month with the same month last year. */
export const VISIT_KEEP_SECONDS = 400 * 24 * 60 * 60;

/**
 * One visit to the website: who (an anonymous browser id), from where, on what,
 * and its totals. The totals are worked out from the visit's events (VisitEvent).
 */
const visitSessionSchema = new mongoose.Schema(
    {
        _id: { type: String, required: true }, // made in the browser
        visitorId: { type: String, required: true },
        visitNo: { type: Number, default: 1 }, // 1 = first time here
        // someone signed in to the dashboard: left out of the numbers unless asked for
        internal: { type: Boolean, default: false },

        startedAt: { type: Date, required: true },
        lastSeenAt: { type: Date, required: true },
        landing: { type: String, default: "/" },
        exit: { type: String, default: "/" },

        source: { type: String, default: "Direct" },
        campaign: { type: String, default: "" },
        device: { type: String, enum: ["mobile", "tablet", "desktop"], default: "desktop" },
        browser: { type: String, default: "" },
        os: { type: String, default: "" },
        // from the hosting's location headers when it sends them, else from the time zone; never a lookup of the IP
        place: { type: String, default: "" },

        activeMs: { type: Number, default: 0 },
        pages: { type: Number, default: 0 },
        calls: { type: Number, default: 0 },
        whatsapps: { type: Number, default: 0 },
        emails: { type: Number, default: 0 },
        forms: { type: Number, default: 0 },
    },
    { versionKey: false },
);

visitSessionSchema.index({ startedAt: 1 }, { expireAfterSeconds: VISIT_KEEP_SECONDS });
visitSessionSchema.index({ visitorId: 1, startedAt: -1 });

export type VisitSessionDoc = InferSchemaType<typeof visitSessionSchema>;

export const VisitSession: Model<VisitSessionDoc> = (mongoose.models.VisitSession as Model<VisitSessionDoc>) || mongoose.model<VisitSessionDoc>("VisitSession", visitSessionSchema);
