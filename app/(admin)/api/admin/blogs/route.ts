/**
 * GET  /api/admin/blogs   (any active admin / editor)
 *   Every blog: drafts, published, active and inactive.
 *   Query: page   = 1-based page (10 blogs per page)
 *          q      = search by title
 *          status = draft | published
 *          active = true | false
 *          category = category id
 *          trending = true
 *   Also returns counts for the dashboard tabs: all, live (published + active),
 *   published, drafts, hidden (inactive), trending.
 *
 * POST /api/admin/blogs   (admin / editor with verified email AND number)
 *   Body (JSON): title, content (editor HTML, stored as-is), image (URL from
 *   /api/admin/blog-images), metaTitle, metaDescription, metaKeywords,
 *   optional slug (made from the title if left out), tags, category,
 *   isActive (default false), blogStatus (default "draft"), isTrending.
 */
import { connection, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { Blog } from "@/database/schema/Blogs.Schema";
import { requireStaff } from "@/lib/auth/requireStaff";
import { blogCounts, findBlog, isDuplicateKey, listBlogs, missingCategories } from "@/lib/blog/blogs";
import { parseCreateBlog, parsePage, parseTitleQuery } from "@/lib/blog/validators";
import { fail, ok, readJson, serverError } from "@/lib/http";

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireStaff(req);
        if (!guard.ok) return guard.response;

        const params = req.nextUrl.searchParams;
        const filter: Record<string, unknown> = {};

        const status = params.get("status");
        if (status) {
            if (status !== "draft" && status !== "published") return fail("status must be draft or published", 400, "INVALID_QUERY");
            filter.blogStatus = status;
        }
        const active = params.get("active");
        if (active) {
            if (active !== "true" && active !== "false") return fail("active must be true or false", 400, "INVALID_QUERY");
            filter.isActive = active === "true";
        }
        const category = params.get("category");
        if (category) {
            if (!mongoose.isValidObjectId(category)) return fail("Invalid category id", 400, "INVALID_CATEGORY");
            filter.category = category;
        }
        if (params.get("trending") === "true") filter.isTrending = true;

        const [result, counts] = await Promise.all([
            listBlogs({
                filter,
                page: parsePage(params.get("page")),
                q: parseTitleQuery(params.get("q")),
                audience: "dashboard",
            }),
            blogCounts(),
        ]);
        return ok({ ...result, counts });
    } catch (error) {
        return serverError("admin/blogs:list", error);
    }
}

export async function POST(req: NextRequest) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const body = await readJson(req);
        if (!body) return fail("Send the blog as a JSON body.", 400, "INVALID_BODY");

        const parsed = parseCreateBlog(body);
        if (!parsed.ok) return fail("Please fix the highlighted fields.", 422, "VALIDATION_ERROR", { errors: parsed.errors });
        const input = parsed.value;

        const missing = await missingCategories([input.category, ...input.tags.map((t) => t.category)]);
        if (missing.length) return fail("Category not found", 422, "VALIDATION_ERROR", { errors: { category: `Unknown category: ${missing.join(", ")}` } });

        if (await Blog.exists({ slug: input.slug })) {
            return fail("A blog with this slug already exists.", 409, "SLUG_TAKEN", { errors: { slug: "This slug is already used" } });
        }

        let created;
        try {
            created = await Blog.create({
                ...input,
                publishedBy: input.blogStatus === "published" ? guard.user.id : null,
            });
        } catch (error) {
            if (isDuplicateKey(error)) {
                return fail("A blog with this slug already exists.", 409, "SLUG_TAKEN", { errors: { slug: "This slug is already used" } });
            }
            throw error;
        }

        const blog = await findBlog({ _id: created._id }, "dashboard");
        return ok({ message: "Blog created", blog }, 201);
    } catch (error) {
        return serverError("admin/blogs:create", error);
    }
}
