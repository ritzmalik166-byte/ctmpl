import mongoose, { type InferSchemaType } from "mongoose";

export const BLOG_STATUSES = ["draft", "published"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

const blogSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, index: true },
        // Editor HTML, stored exactly as sent (never stripped or rewritten)
        content: { type: String, required: true },
        image: { type: String, required: true, trim: true },

        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        metaTitle: { type: String, required: true, trim: true },
        metaDescription: { type: String, required: true, trim: true },
        metaKeywords: { type: [String], required: true },
        tags: [
            {
                _id: false,
                name: { type: String, required: true, trim: true },
                category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
            },
        ],

        isActive: { type: Boolean, default: false },
        blogStatus: { type: String, enum: BLOG_STATUSES, default: "draft", required: true },
        publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

        // Tracking
        totalViews: { type: Number, default: 0 },
        uniqueViews: { type: Number, default: 0 },
        shares: { type: Number, default: 0 },
        // Never sent to the website or dashboard
        ipAddresses: { type: [String], index: true, select: false },

        isTrending: { type: Boolean, default: false },
        category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    },
    // Mongoose sets createdAt and updatedAt (and keeps updatedAt current on every update)
    { timestamps: true },
);

// The website list: active + published, newest first
blogSchema.index({ isActive: 1, blogStatus: 1, createdAt: -1 });

export type BlogDoc = InferSchemaType<typeof blogSchema>;

export const Blog: mongoose.Model<BlogDoc> =
    (mongoose.models.Blog as mongoose.Model<BlogDoc>) || mongoose.model<BlogDoc>("Blog", blogSchema);
