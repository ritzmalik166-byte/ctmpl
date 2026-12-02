/**
 * /api/admin/blogs/:idOrSlug   (the blog's Mongo id or its slug)
 *
 * GET     any active admin / editor. Any blog, drafts and inactive included.
 * PATCH   admin / editor with verified email AND number. Send only the fields
 *         to change: content, title, slug, image, meta*, tags, category,
 *         isActive (show / hide on the site), blogStatus (draft / published),
 *         isTrending. Content HTML is stored exactly as sent.
 * DELETE  drafts: admin or editor. Published blogs: admin only.
 *         Its uploaded images (cover, story images, unused uploads under its
 *         slug) are deleted too, unless another blog still uses them.
 */
import { connection, type NextRequest } from "next/server";
import { Blog } from "@/database/schema/Blogs.Schema";
import { requireStaff } from "@/lib/auth/requireStaff";
import { cleanUpBlogImages, findBlog, idOrSlugFilter, isDuplicateKey, missingCategories, removeImageIfUnused } from "@/lib/blog/blogs";
import { parseUpdateBlog } from "@/lib/blog/validators";
import { fail, ok, readJson, serverError } from "@/lib/http";

type Ctx = { params: Promise<{ idOrSlug: string }> };

const SLUG_TAKEN = { errors: { slug: "This slug is already used" } };

export async function GET(req: NextRequest, { params }: Ctx) {
    await connection();
    try {
        const guard = await requireStaff(req);
        if (!guard.ok) return guard.response;

        const blog = await findBlog(idOrSlugFilter((await params).idOrSlug), "dashboard");
        if (!blog) return fail("Blog not found", 404, "NOT_FOUND");
        return ok({ blog });
    } catch (error) {
        return serverError("admin/blogs:get", error);
    }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const existing = await Blog.findOne(idOrSlugFilter((await params).idOrSlug)).select("slug image blogStatus").lean();
        if (!existing) return fail("Blog not found", 404, "NOT_FOUND");

        const body = await readJson(req);
        if (!body) return fail("Send the changes as a JSON body.", 400, "INVALID_BODY");

        const parsed = parseUpdateBlog(body);
        if (!parsed.ok) return fail("Please fix the highlighted fields.", 422, "VALIDATION_ERROR", { errors: parsed.errors });
        const changes: Record<string, unknown> = { ...parsed.value };

        const categoryIds = [
            ...(parsed.value.category !== undefined ? [parsed.value.category] : []),
            ...(parsed.value.tags ?? []).map((t) => t.category),
        ];
        const missing = await missingCategories(categoryIds);
        if (missing.length) return fail("Category not found", 422, "VALIDATION_ERROR", { errors: { category: `Unknown category: ${missing.join(", ")}` } });

        if (parsed.value.slug && parsed.value.slug !== existing.slug) {
            if (await Blog.exists({ slug: parsed.value.slug, _id: { $ne: existing._id } })) {
                return fail("A blog with this slug already exists.", 409, "SLUG_TAKEN", SLUG_TAKEN);
            }
        }

        // Record who published it when a draft goes live
        if (parsed.value.blogStatus === "published" && existing.blogStatus !== "published") {
            changes.publishedBy = guard.user.id;
        }

        try {
            await Blog.updateOne({ _id: existing._id }, { $set: changes }, { runValidators: true });
        } catch (error) {
            if (isDuplicateKey(error)) return fail("A blog with this slug already exists.", 409, "SLUG_TAKEN", SLUG_TAKEN);
            throw error;
        }

        // A replaced image that we stored ourselves is no longer needed
        if (parsed.value.image && parsed.value.image !== existing.image) await removeImageIfUnused(existing.image);

        const blog = await findBlog({ _id: existing._id }, "dashboard");
        return ok({ message: "Blog updated", blog });
    } catch (error) {
        return serverError("admin/blogs:update", error);
    }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const existing = await Blog.findOne(idOrSlugFilter((await params).idOrSlug)).select("title slug image content blogStatus").lean();
        if (!existing) return fail("Blog not found", 404, "NOT_FOUND");

        if (existing.blogStatus === "published" && guard.user.role !== "admin") {
            return fail("Only an admin can delete a published blog.", 403, "ADMIN_ONLY");
        }

        await Blog.deleteOne({ _id: existing._id });
        const imagesDeleted = await cleanUpBlogImages(existing);

        return ok({ message: `"${existing.title}" has been deleted`, id: String(existing._id), slug: existing.slug, imageDeleted: imagesDeleted > 0, imagesDeleted });
    } catch (error) {
        return serverError("admin/blogs:delete", error);
    }
}
