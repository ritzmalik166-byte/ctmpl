import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { CONTACT_FORMS, ENQUIRY_STATUSES } from "@/lib/enquiry/rules";

/**
 * A message from one of the website's contact forms (see CONTACT_FORMS in
 * lib/enquiry/rules): the meeting room (Contact us / home), the blog post
 * clipboard, the menu's letter pad, or a newsletter sign-up (email only).
 * Managed in the dashboard under Contact enquiries.
 */
const enquirySchema = new mongoose.Schema(
    {
        form: { type: String, enum: CONTACT_FORMS, required: true },

        name: { type: String, trim: true, maxlength: 80, default: "" },
        // ISO code of the sender's country (IN, AE, GB, SG, US); from the phone for the one-box forms
        country: { type: String, trim: true, maxlength: 2, default: "" },
        // tidied: "+919876543210"
        phone: { type: String, trim: true, maxlength: 20, default: "" },
        email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
        // blog enquiry: the service floor's slug (or "other")
        service: { type: String, trim: true, maxlength: 80, default: "" },
        message: { type: String, maxlength: 2000, default: "" },

        // where it was sent from: the page's path, and the blog post's title for blog enquiries
        page: { type: String, trim: true, maxlength: 200, default: "" },
        sourceTitle: { type: String, trim: true, maxlength: 300, default: "" },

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

        status: { type: String, enum: ENQUIRY_STATUSES, default: "new" },
        adminNote: { type: String, maxlength: 2000, default: "" },
        handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

        // a salted hash of the sender's IP (for abuse checks; the IP itself isn't kept)
        ipHash: { type: String, default: "", select: false },
        userAgent: { type: String, maxlength: 300, default: "" },
    },
    { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ form: 1, status: 1, createdAt: -1 });
enquirySchema.index({ form: 1, email: 1 });

export type EnquiryDoc = InferSchemaType<typeof enquirySchema>;

export const Enquiry: Model<EnquiryDoc> = (mongoose.models.Enquiry as Model<EnquiryDoc>) || mongoose.model<EnquiryDoc>("Enquiry", enquirySchema);
