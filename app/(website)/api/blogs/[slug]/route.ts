/**
 * GET /api/blogs/:slug  (public, used by the website)
 * Returns the full blog (content HTML included) only if it is active AND
 * published. Drafts and inactive blogs answer 404, as if they don't exist.
 */
import { connection, type NextRequest } from "next/server";
import { connectDB } from "@/database/connection";
import { findBlog, PUBLIC_FILTER } from "@/lib/blog/blogs";
import { isValidSlug } from "@/lib/blog/validators";
import { fail, ok, serverError } from "@/lib/http";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
    await connection();
    try {
        const slug = (await params).slug.toLowerCase();
        if (!isValidSlug(slug)) return fail("Blog not found", 404, "NOT_FOUND");

        await connectDB();
        const blog = await findBlog({ slug, ...PUBLIC_FILTER }, "website");
        if (!blog) return fail("Blog not found", 404, "NOT_FOUND");

        return ok({ blog });
    } catch (error) {
        return serverError("blogs:get", error);
    }
}
