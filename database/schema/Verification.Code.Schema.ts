import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { VERIFY_PURPOSES } from "@/lib/enquiry/rules";

/**
 * A one-time code proving a website visitor owns the mobile (India, by SMS)
 * or email (UAE, UK, Singapore, USA) they typed into the contact or careers
 * form. Once the code is right it turns into a short-lived token, which the
 * form sends with the enquiry; the token is used up by that enquiry.
 * Codes and tokens are stored only as hashes. MongoDB deletes expired ones.
 */
const verificationCodeSchema = new mongoose.Schema(
    {
        purpose: { type: String, enum: VERIFY_PURPOSES, required: true },
        channel: { type: String, enum: ["sms", "email"], required: true },
        // "+919876543210" or "name@company.com"
        target: { type: String, required: true },

        codeHash: { type: String, required: true },
        attempts: { type: Number, default: 0 },
        sends: { type: Number, default: 1 },
        lastSentAt: { type: Date, default: Date.now },

        verifiedAt: { type: Date, default: null },
        tokenHash: { type: String, default: null },

        expiresAt: { type: Date, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } },
);

verificationCodeSchema.index({ purpose: 1, target: 1 }, { unique: true });
verificationCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type VerificationCodeDoc = InferSchemaType<typeof verificationCodeSchema>;

export const VerificationCode: Model<VerificationCodeDoc> =
    (mongoose.models.VerificationCode as Model<VerificationCodeDoc>) || mongoose.model<VerificationCodeDoc>("VerificationCode", verificationCodeSchema);
