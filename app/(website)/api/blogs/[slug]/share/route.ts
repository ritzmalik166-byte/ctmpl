/**
 * POST /api/blogs/:slug/share  (public, used by the website's share buttons)
 * Adds one to a live post's share count. Drafts, hidden posts and unknown
 * slugs answer 404. Body: { network } (only used to reject junk).
 */
import { type NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { Blog } from "@/database/schema/Blogs.Schema";
import { PUBLIC_FILTER } from "@/lib/blog/blogs";
import { isValidSlug } from "@/lib/blog/validators";
import { fail, ok, readJson, serverError } from "@/lib/http";

const NETWORKS = new Set(["whatsapp", "linkedin", "facebook", "x", "email", "copy", "native"]);

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
    try {
        const slug = (await params).slug.toLowerCase();
        if (!isValidSlug(slug)) return fail("Blog not found", 404, "NOT_FOUND");
        const body = await readJson(req);
        if (!body || typeof body.network !== "string" || !NETWORKS.has(body.network)) return fail("Unknown network", 400, "INVALID_NETWORK");

        await connectDB();
        const blog = await Blog.findOneAndUpdate({ slug, ...PUBLIC_FILTER }, { $inc: { shares: 1 } }, { new: true, projection: { shares: 1 } }).lean();
        if (!blog) return fail("Blog not found", 404, "NOT_FOUND");
        return ok({ shares: blog.shares });
    } catch (error) {
        return serverError("blogs:share", error);
    }
}
