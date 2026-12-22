import mongoose, { type InferSchemaType, type Model } from "mongoose";

/**
 * One rate-limit window: how many requests a key (e.g. "contact:<ip hash>")
 * made since the window opened. Kept in MongoDB so every server instance
 * shares the count; MongoDB's TTL monitor deletes a window once it expires.
 */
const rateLimitSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
});

rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RateLimitDoc = InferSchemaType<typeof rateLimitSchema>;

export const RateLimit: Model<RateLimitDoc> = (mongoose.models.RateLimit as Model<RateLimitDoc>) || mongoose.model<RateLimitDoc>("RateLimit", rateLimitSchema);
