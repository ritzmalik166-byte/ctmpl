/**
 * GET /api/blogs  (public, used by the website)
 * Only blogs that are BOTH isActive: true AND blogStatus: "published".
 *
 * Query: page     = 1-based page (10 blogs per page)
 *        q        = search by title (case-insensitive)
 *        category = category id
 *        trending = true → only trending blogs
 * The HTML body is left out of lists; fetch /api/blogs/:slug for the full post.
 */
import { connection, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { listBlogs, PUBLIC_FILTER } from "@/lib/blog/blogs";
import { parsePage, parseTitleQuery } from "@/lib/blog/validators";
import { fail, ok, serverError } from "@/lib/http";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const params = req.nextUrl.searchParams;
        const filter: Record<string, unknown> = { ...PUBLIC_FILTER };

        const category = params.get("category");
        if (category) {
            if (!mongoose.isValidObjectId(category)) return fail("Invalid category id", 400, "INVALID_CATEGORY");
            filter.category = category;
        }
        if (params.get("trending") === "true") filter.isTrending = true;

        await connectDB();
        const result = await listBlogs({
            filter,
            page: parsePage(params.get("page")),
            q: parseTitleQuery(params.get("q")),
            audience: "website",
        });
        return ok(result);
    } catch (error) {
        return serverError("blogs:list", error);
    }
}
