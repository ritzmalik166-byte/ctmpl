import "server-only";
import mongoose, { type QueryFilter } from "mongoose";
import { Blog, type BlogDoc } from "@/database/schema/Blogs.Schema";
import { Category } from "@/database/schema/Category.Schema";
import "@/database/schema/User.Schema";
import { BLOGS_PER_PAGE, escapeRegex } from "./validators";
import { deleteImage, listImages, locateImage } from "./imageStorage";

/** What the website may ever see. */
export const PUBLIC_FILTER = { isActive: true, blogStatus: "published" } as const;

type Audience = "website" | "dashboard";

// publishedBy is a dashboard detail; internal user ids stay off the website.
const DETAIL_PROJECTION: Record<Audience, string> = {
    website: "-ipAddresses -publishedBy -__v",
    dashboard: "-ipAddresses -__v",
};
// Lists skip the HTML body so each page stays small and fast.
const LIST_PROJECTION: Record<Audience, string> = {
    website: `-content ${DETAIL_PROJECTION.website}`,
    dashboard: `-content ${DETAIL_PROJECTION.dashboard}`,
};

function populateFor(audience: Audience) {
    return [
        { path: "category", select: "name slug" },
        { path: "tags.category", select: "name slug" },
        ...(audience === "dashboard" ? [{ path: "publishedBy", select: "name role" }] : []),
    ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toBlogJson(doc: any) {
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return { id: String(_id), ...rest };
}

export async function listBlogs({
    filter,
    page,
    q,
    audience,
}: {
    filter: QueryFilter<BlogDoc>;
    page: number;
    q: string | null;
    audience: Audience;
}) {
    const where: QueryFilter<BlogDoc> = { ...filter };
    if (q) where.title = { $regex: escapeRegex(q), $options: "i" };

    const [blogs, total] = await Promise.all([
        Blog.find(where)
            .select(LIST_PROJECTION[audience])
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * BLOGS_PER_PAGE)
            .limit(BLOGS_PER_PAGE)
            .populate(populateFor(audience))
            .lean(),
        Blog.countDocuments(where),
    ]);

    return {
        blogs: blogs.map(toBlogJson),
        pagination: {
            page,
            limit: BLOGS_PER_PAGE,
            total,
            totalPages: Math.max(1, Math.ceil(total / BLOGS_PER_PAGE)),
            hasNextPage: page * BLOGS_PER_PAGE < total,
        },
        ...(q ? { query: q } : {}),
    };
}

/** Dashboard routes accept either the Mongo id or the slug. */
export function idOrSlugFilter(value: string): QueryFilter<BlogDoc> {
    return mongoose.isValidObjectId(value) && /^[a-f0-9]{24}$/i.test(value)
        ? { $or: [{ _id: value }, { slug: value.toLowerCase() }] }
        : { slug: value.toLowerCase() };
}

export async function findBlog(filter: QueryFilter<BlogDoc>, audience: Audience) {
    return toBlogJson(await Blog.findOne(filter).select(DETAIL_PROJECTION[audience]).populate(populateFor(audience)).lean());
}

export function isDuplicateKey(error: unknown): boolean {
    return typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;
}

export type ImageUse = { id: string; slug: string; title: string; as: "cover" | "content" };

/**
 * Which blogs use each image: as the cover (image field) or inside the story
 * (the file name appears in the HTML; names are unique, so this is exact enough).
 */
export async function imageUsage(images: { url: string; name: string }[]): Promise<Map<string, ImageUse>> {
    const usage = new Map<string, ImageUse>();
    if (!images.length) return usage;
    const blogs = await Blog.find({
        $or: [{ image: { $in: images.map((i) => i.url) } }, { content: { $regex: images.map((i) => escapeRegex(i.name)).join("|") } }],
    })
        .select("image slug title content")
        .lean();
    for (const image of images) {
        const cover = blogs.find((b) => b.image === image.url);
        const inline = cover ? null : blogs.find((b) => b.content.includes(image.name));
        const blog = cover ?? inline;
        if (blog) usage.set(image.url, { id: String(blog._id), slug: blog.slug, title: blog.title, as: cover ? "cover" : "content" });
    }
    return usage;
}

/**
 * Deletes an image file once no blog uses it (as cover or inside a story).
 * External URLs (not saved by our image API) are left alone. Never throws.
 */
export async function removeImageIfUnused(url: string) {
    try {
        const location = await locateImage(url);
        if (!location) return false;
        if ((await imageUsage([{ url: location.url, name: location.name }])).size) return false;
        return await deleteImage(location);
    } catch (error) {
        console.error("[blogs:image-cleanup]", error);
        return false;
    }
}

const LOCAL_PATH_IN_HTML = /\/blogs-images\/[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|webp)/g;
const URL_IN_HTML = /https:\/\/[^\s"'<>)]+\.(?:jpg|jpeg|webp)/gi;

/**
 * After a blog is deleted: removes its cover, the images used inside its story,
 * and any other uploads filed under its slug, unless another blog still uses them.
 */
export async function cleanUpBlogImages(blog: { slug: string; image: string; content?: string }) {
    const candidates = new Set<string>([blog.image]);
    for (const match of blog.content?.match(LOCAL_PATH_IN_HTML) ?? []) candidates.add(match);
    for (const match of blog.content?.match(URL_IN_HTML) ?? []) candidates.add(match);
    try {
        for (const image of await listImages(blog.slug)) candidates.add(image.url);
    } catch (error) {
        console.error("[blogs:image-cleanup:list]", error);
    }
    let removed = 0;
    for (const url of candidates) if (await removeImageIfUnused(url)) removed++;
    return removed;
}

/** Category ids (main + tags) that don't exist. */
export async function missingCategories(ids: (mongoose.Types.ObjectId | null | undefined)[]) {
    const unique = [...new Set(ids.filter(Boolean).map(String))];
    if (unique.length === 0) return [];
    const found = await Category.find({ _id: { $in: unique } }).select("_id").lean();
    const foundIds = new Set(found.map((c: { _id: unknown }) => String(c._id)));
    return unique.filter((id) => !foundIds.has(id));
}

/** Totals for the dashboard tabs, in one round trip. */
export async function blogCounts() {
    const [row] = await Blog.aggregate<Record<string, number>>([
        {
            $group: {
                _id: null,
                all: { $sum: 1 },
                published: { $sum: { $cond: [{ $eq: ["$blogStatus", "published"] }, 1, 0] } },
                live: { $sum: { $cond: [{ $and: [{ $eq: ["$blogStatus", "published"] }, "$isActive"] }, 1, 0] } },
                hidden: { $sum: { $cond: ["$isActive", 0, 1] } },
                trending: { $sum: { $cond: ["$isTrending", 1, 0] } },
            },
        },
    ]);
    const all = row?.all ?? 0;
    const published = row?.published ?? 0;
    return { all, live: row?.live ?? 0, published, drafts: all - published, hidden: row?.hidden ?? 0, trending: row?.trending ?? 0 };
}
