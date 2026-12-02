/**
 * Blog image API. Images: .jpg / .jpeg / .webp only, 600 KB max.
 * Two storages:
 *   server → public/blogs-images/<blog-slug>/<file>   URL: /blogs-images/<blog-slug>/<file>
 *   cloud  → Azure Blob container, blob "<blog-slug>/<file>"   URL: https://…/<blog-slug>/<file>
 * Upload first, then paste the returned `url` into the blog's image field.
 *
 * GET    ?slug=<blog-slug>[&storage=server|cloud]          list that blog's images (any active admin / editor)
 * POST   multipart: file, slug, storage (default server)    upload → { image: { url, … } }
 * PUT    multipart: file, url (current image), [storage], [slug]
 *        uploads the new image FIRST, points every blog using the old URL at
 *        the new one, then deletes the old file.
 * DELETE JSON { url } or ?url=   deletes the file (refused while a blog uses it as cover or in its story)
 * POST / PUT / DELETE need an admin / editor with verified email AND number.
 */
import { connection, type NextRequest } from "next/server";
import { Blog } from "@/database/schema/Blogs.Schema";
import { requireStaff } from "@/lib/auth/requireStaff";
import { imageUsage } from "@/lib/blog/blogs";
import {
    ImageError,
    MAX_IMAGE_BYTES,
    deleteImage,
    imageExists,
    listImages,
    locateImage,
    parseSlug,
    parseStorage,
    saveImage,
    storageFailure,
    validateImageFile,
} from "@/lib/blog/imageStorage";
import { fail, ok, readJson, serverError } from "@/lib/http";

// Room for the 600 KB file plus the multipart envelope and text fields
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;

function imageFailure(scope: string, error: unknown) {
    if (error instanceof ImageError) return fail(error.message, error.status, error.code);
    return serverError(scope, error);
}

async function readUpload(req: NextRequest): Promise<FormData> {
    const length = Number(req.headers.get("content-length") ?? 0);
    if (length > MAX_REQUEST_BYTES) throw new ImageError("Image is larger than 600 KB.", 413, "IMAGE_TOO_LARGE");
    if (!req.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
        throw new ImageError("Send the image as multipart/form-data with a 'file' field.", 400, "INVALID_BODY");
    }
    try {
        return await req.formData();
    } catch {
        throw new ImageError("Couldn't read the uploaded form.", 400, "INVALID_BODY");
    }
}

const field = (form: FormData, key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : undefined;
};

export async function GET(req: NextRequest) {
    await connection();
    try {
        const guard = await requireStaff(req);
        if (!guard.ok) return guard.response;

        const params = req.nextUrl.searchParams;
        const slug = parseSlug(params.get("slug"));
        const storage = params.get("storage") ? parseStorage(params.get("storage")) : undefined;

        const images = await listImages(slug, storage).catch((error) => {
            throw storageFailure(error);
        });

        // Say which blog (if any) uses each image, as its cover or inside the story
        const usage = await imageUsage(images);

        return ok({ slug, images: images.map((image) => ({ ...image, usedBy: usage.get(image.url) ?? null })) });
    } catch (error) {
        return imageFailure("blog-images:list", error);
    }
}

export async function POST(req: NextRequest) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const form = await readUpload(req);
        const slug = parseSlug(field(form, "slug"));
        const storage = parseStorage(field(form, "storage"));
        const image = await validateImageFile(form.get("file"));

        const saved = await saveImage(image, slug, storage).catch((error) => {
            throw storageFailure(error);
        });
        return ok({ message: "Image uploaded. Copy the URL into the blog's image field.", image: saved }, 201);
    } catch (error) {
        return imageFailure("blog-images:upload", error);
    }
}

export async function PUT(req: NextRequest) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const form = await readUpload(req);
        const oldUrl = field(form, "url");
        if (!oldUrl) throw new ImageError("Send the current image URL in the 'url' field.", 400, "URL_REQUIRED");

        const old = await locateImage(oldUrl).catch((error) => {
            throw storageFailure(error);
        });
        if (!old) throw new ImageError("That URL isn't an image saved by this site.", 400, "NOT_OUR_IMAGE");
        if (!(await imageExists(old).catch((error) => { throw storageFailure(error); }))) {
            throw new ImageError("The current image wasn't found.", 404, "NOT_FOUND");
        }

        const storage = parseStorage(field(form, "storage"), old.storage);
        const slug = field(form, "slug") ? parseSlug(field(form, "slug")) : old.slug;
        const image = await validateImageFile(form.get("file"));

        // 1. new file first, so a failed upload never leaves a blog without an image
        const saved = await saveImage(image, slug, storage).catch((error) => {
            throw storageFailure(error);
        });
        // 2. move blogs over to the new URL
        const { modifiedCount } = await Blog.updateMany({ image: old.url }, { $set: { image: saved.url } });
        // 3. remove the old file
        const oldDeleted = await deleteImage(old).catch((error) => {
            console.error("[blog-images:replace] old image not deleted", error);
            return false;
        });

        return ok({ message: "Image replaced", image: saved, replacedUrl: old.url, oldDeleted, blogsUpdated: modifiedCount });
    } catch (error) {
        return imageFailure("blog-images:replace", error);
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const guard = await requireStaff(req, { requireVerified: true });
        if (!guard.ok) return guard.response;

        const body = req.headers.get("content-type")?.includes("application/json") ? await readJson(req) : null;
        const url = (typeof body?.url === "string" ? body.url : req.nextUrl.searchParams.get("url"))?.trim();
        if (!url) throw new ImageError("Send the image URL to delete.", 400, "URL_REQUIRED");

        const location = await locateImage(url).catch((error) => {
            throw storageFailure(error);
        });
        if (!location) throw new ImageError("That URL isn't an image saved by this site.", 400, "NOT_OUR_IMAGE");

        // Don't leave a blog pointing at a missing file (cover or an image inside the story)
        const usedBy = (await imageUsage([{ url: location.url, name: location.name }])).get(location.url);
        if (usedBy) {
            const where = usedBy.as === "cover" ? "as the cover of" : "inside the story";
            return fail(`This image is used ${where} “${usedBy.title}”. Remove it there first.`, 409, "IMAGE_IN_USE", { usedBy });
        }

        const deleted = await deleteImage(location).catch((error) => {
            throw storageFailure(error);
        });
        if (!deleted) throw new ImageError("Image not found.", 404, "NOT_FOUND");
        return ok({ message: "Image deleted", url: location.url });
    } catch (error) {
        return imageFailure("blog-images:delete", error);
    }
}
