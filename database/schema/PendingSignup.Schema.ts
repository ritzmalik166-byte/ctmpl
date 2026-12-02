import mongoose, { type InferSchemaType, type Model } from "mongoose";

/**
 * Temporary record used during the signup flow.
 * The real User is only created once BOTH email and number are verified.
 * MongoDB deletes the record automatically when `expiresAt` passes (TTL index).
 */
const pendingSignupSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, lowercase: true, trim: true, index: true },
        number: { type: String, required: true, trim: true, index: true },
        passwordHash: { type: String, required: true },

        emailOtp: { type: String, default: null },
        emailOtpExpiry: { type: Date, default: null },
        emailOtpAttempts: { type: Number, default: 0 },
        emailVerified: { type: Boolean, default: false },

        numberOtp: { type: String, default: null },
        numberOtpExpiry: { type: Date, default: null },
        numberOtpAttempts: { type: Number, default: 0 },
        numberVerified: { type: Boolean, default: false },

        lastOtpSentAt: { type: Date, default: null },
        expiresAt: { type: Date, required: true },
    },
    { timestamps: true }
);

pendingSignupSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type PendingSignupDoc = InferSchemaType<typeof pendingSignupSchema>;

export const PendingSignup: Model<PendingSignupDoc> =
    (mongoose.models.PendingSignup as Model<PendingSignupDoc>) ||
    mongoose.model<PendingSignupDoc>("PendingSignup", pendingSignupSchema);
