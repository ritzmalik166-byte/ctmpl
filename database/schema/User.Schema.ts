import mongoose, { type InferSchemaType, type Model } from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        // Stored as a bcrypt hash. Excluded from queries unless explicitly selected.
        password: { type: String, required: true, minlength: 8, select: false },
        // 10-digit Indian mobile number (normalised, no +91 prefix).
        number: { type: String, required: true, unique: true, trim: true },

        // Login OTP. Stored as an HMAC hash (never the plain code) and hidden by default.
        otp: { type: String, default: null, select: false },
        otpExpiry: { type: Date, default: null, select: false },
        otpAttempts: { type: Number, default: 0, select: false },
        otpChannel: { type: String, enum: ["email", "sms", null], default: null, select: false },
        otpVerified: { type: Boolean, default: false },
        otpVerifiedAt: { type: Date, default: null },

        emailVerified: { type: Boolean, default: false },
        numberVerified: { type: Boolean, default: false },

        role: { type: String, enum: ["admin", "editor"], default: "editor" },

        profilePicture: { type: String, default: null },
        // New accounts stay inactive until an admin approves them.
        isActive: { type: Boolean, default: false },
        lastLoginAt: { type: Date, default: null },
    },
    { timestamps: true } // manages createdAt / updatedAt automatically
);

export type UserDoc = InferSchemaType<typeof userSchema>;

// Reuse the compiled model across hot reloads to avoid OverwriteModelError.
export const User: Model<UserDoc> =
    (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>("User", userSchema);
