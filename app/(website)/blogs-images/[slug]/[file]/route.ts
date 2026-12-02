/**
 * GET /blogs-images/:slug/:file
 * Serves images uploaded with storage "server" (public/blogs-images/<slug>/<file>).
 * `next start` only serves public/ files that existed when it started, so
 * images uploaded later are streamed from disk here. File names are unique,
 * so browsers and CDNs may cache them forever.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection, type NextRequest } from "next/server";
import { LOCAL_IMAGE_RE } from "@/lib/blog/validators";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
const ROOT = path.join(process.cwd(), "public", "blogs-images");

type Ctx = { params: Promise<{ slug: string; file: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
    await connection();
    const { slug, file } = await params;
    // Only names our upload API creates: no "..", no slashes, no other extensions
    if (!LOCAL_IMAGE_RE.test(`/blogs-images/${slug}/${file}`)) return new Response("Not found", { status: 404 });

    try {
        const data = await readFile(path.join(ROOT, slug, file));
        return new Response(new Uint8Array(data), {
            headers: {
                "Content-Type": TYPES[path.extname(file)],
                "Content-Length": String(data.length),
                "Cache-Control": "public, max-age=31536000, immutable",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch {
        return new Response("Not found", { status: 404 });
    }
}
