import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, rm, rmdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobServiceClient, type ContainerClient } from "@azure/storage-blob";
import { LOCAL_IMAGE_RE, SLUG_RE, slugify } from "./validators";

export const IMAGE_STORAGES = ["server", "cloud"] as const;
export type ImageStorage = (typeof IMAGE_STORAGES)[number];

export const MAX_IMAGE_BYTES = 600 * 1024; // 600 KB
const ALLOWED: Record<string, "image/jpeg" | "image/webp"> = { jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

const PUBLIC_DIR = path.join(process.cwd(), "public");
const LOCAL_ROOT = path.join(PUBLIC_DIR, "blogs-images");
const LOCAL_URL_PREFIX = "/blogs-images";

/** An error with a message that is safe to show to the user. */
export class ImageError extends Error {
    constructor(
        message: string,
        public status = 400,
        public code = "INVALID_IMAGE",
    ) {
        super(message);
    }
}

export type StoredImage = {
    url: string;
    storage: ImageStorage;
    name: string;
    size: number;
    contentType: string;
    updatedAt: string | null;
};

// ---------------------------------------------------------------- validation

export type ValidImage = { buffer: Buffer; ext: string; contentType: "image/jpeg" | "image/webp"; baseName: string };

function sniff(buffer: Buffer): "image/jpeg" | "image/webp" | null {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
    if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
        return "image/webp";
    }
    return null;
}

/**
 * Checks extension, declared MIME type and the file's real bytes, so a renamed
 * .png / .svg / script can't get through. Size limit: 600 KB.
 */
export async function validateImageFile(file: unknown): Promise<ValidImage> {
    if (!(file instanceof File)) throw new ImageError("Attach an image in the 'file' field.", 400, "IMAGE_REQUIRED");
    if (file.size === 0) throw new ImageError("The image file is empty.");
    if (file.size > MAX_IMAGE_BYTES) {
        throw new ImageError(`Image is ${Math.ceil(file.size / 1024)} KB. The limit is 600 KB.`, 413, "IMAGE_TOO_LARGE");
    }

    const ext = path.extname(file.name).slice(1).toLowerCase();
    const expected = ALLOWED[ext];
    if (!expected) throw new ImageError("Only .jpg, .jpeg and .webp images are allowed.", 415, "UNSUPPORTED_IMAGE_TYPE");
    if (file.type && file.type !== expected) {
        throw new ImageError(`The file is named .${ext} but was sent as ${file.type}.`, 415, "UNSUPPORTED_IMAGE_TYPE");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.length > MAX_IMAGE_BYTES) throw new ImageError("Image is larger than 600 KB.", 413, "IMAGE_TOO_LARGE");
    if (sniff(buffer) !== expected) {
        throw new ImageError("The file isn't a real JPG or WEBP image.", 415, "UNSUPPORTED_IMAGE_TYPE");
    }

    const baseName = slugify(path.basename(file.name, path.extname(file.name))).slice(0, 60).replace(/-+$/g, "") || "image";
    return { buffer, ext, contentType: expected, baseName };
}

/** e.g. "office-team-mk3d9a7f2b.webp" — never uses the uploaded name as a path. */
function makeFileName(image: ValidImage) {
    return `${image.baseName}-${Date.now().toString(36)}${randomBytes(3).toString("hex")}.${image.ext}`;
}

export function parseStorage(value: unknown, fallback: ImageStorage = "server"): ImageStorage {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value === "string" && (IMAGE_STORAGES as readonly string[]).includes(value)) return value as ImageStorage;
    throw new ImageError("Storage must be 'server' or 'cloud'.", 400, "INVALID_STORAGE");
}

export function parseSlug(value: unknown): string {
    if (typeof value !== "string" || !SLUG_RE.test(value.trim().toLowerCase()) || value.trim().length > 120) {
        throw new ImageError("Send the blog slug (lowercase letters, numbers and hyphens).", 400, "INVALID_SLUG");
    }
    return value.trim().toLowerCase();
}

// ---------------------------------------------------------------- azure

let containerPromise: Promise<ContainerClient> | null = null;

export function isCloudConfigured() {
    return Boolean(process.env.AZURE_STORAGE_CONNECTION_STRING);
}

function cloudContainer(): Promise<ContainerClient> {
    if (!isCloudConfigured()) {
        return Promise.reject(new ImageError("Cloud storage isn't set up on this server yet.", 503, "CLOUD_NOT_CONFIGURED"));
    }
    containerPromise ??= (async () => {
        const service = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!);
        const container = service.getContainerClient(process.env.AZURE_STORAGE_CONTAINER || "blogs-images");
        // Images are linked straight from the website, so the container allows anonymous blob reads.
        await container.createIfNotExists({ access: "blob" });
        return container;
    })().catch((error) => {
        containerPromise = null;
        throw error;
    });
    return containerPromise;
}

/** Public base for blob links: a CDN / custom domain if set, else the container URL. */
async function cloudBaseUrl(): Promise<string> {
    const custom = process.env.AZURE_STORAGE_PUBLIC_URL?.replace(/\/+$/, "");
    return custom || (await cloudContainer()).url.replace(/\/+$/, "");
}

// ---------------------------------------------------------------- locate

export type ImageLocation =
    | { storage: "server"; slug: string; name: string; filePath: string; url: string }
    | { storage: "cloud"; slug: string; name: string; blobName: string; url: string };

/**
 * Maps a URL back to a file we own. Returns null for external URLs, so the
 * API can never be used to touch anything outside the blog image folders.
 */
export async function locateImage(url: string): Promise<ImageLocation | null> {
    const local = LOCAL_IMAGE_RE.exec(url);
    if (local) {
        const [, slug, name] = local;
        const filePath = path.join(LOCAL_ROOT, slug, name);
        if (!filePath.startsWith(LOCAL_ROOT + path.sep)) return null; // belt and braces; the regex already forbids "..", "/"
        return { storage: "server", slug, name, filePath, url };
    }
    if (!isCloudConfigured() || !/^https:\/\//i.test(url)) return null;

    const base = await cloudBaseUrl();
    if (!url.startsWith(base + "/")) return null;
    const blobName = decodeURIComponent(url.slice(base.length + 1).split(/[?#]/)[0]);
    const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|webp))$/.exec(blobName);
    if (!match) return null;
    return { storage: "cloud", slug: match[1], name: match[2], blobName, url };
}

// ---------------------------------------------------------------- operations

export async function saveImage(image: ValidImage, slug: string, storage: ImageStorage): Promise<StoredImage> {
    const name = makeFileName(image);

    if (storage === "server") {
        const dir = path.join(LOCAL_ROOT, slug);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, name), image.buffer, { flag: "wx" });
        return {
            url: `${LOCAL_URL_PREFIX}/${slug}/${name}`,
            storage,
            name,
            size: image.buffer.length,
            contentType: image.contentType,
            updatedAt: new Date().toISOString(),
        };
    }

    const container = await cloudContainer();
    const blobName = `${slug}/${name}`;
    await container.getBlockBlobClient(blobName).uploadData(image.buffer, {
        blobHTTPHeaders: { blobContentType: image.contentType, blobCacheControl: "public, max-age=31536000, immutable" },
        conditions: { ifNoneMatch: "*" },
    });
    return {
        url: `${await cloudBaseUrl()}/${blobName}`,
        storage,
        name,
        size: image.buffer.length,
        contentType: image.contentType,
        updatedAt: new Date().toISOString(),
    };
}

export async function imageExists(location: ImageLocation): Promise<boolean> {
    if (location.storage === "server") {
        return stat(location.filePath).then((s) => s.isFile(), () => false);
    }
    return (await cloudContainer()).getBlockBlobClient(location.blobName).exists();
}

/** Deletes the file. Returns false when it was already gone. */
export async function deleteImage(location: ImageLocation): Promise<boolean> {
    if (location.storage === "server") {
        const existed = await imageExists(location);
        await rm(location.filePath, { force: true });
        // Tidy the blog's folder once its last image is gone
        await rmdir(path.dirname(location.filePath)).catch(() => {});
        return existed;
    }
    const result = await (await cloudContainer()).getBlockBlobClient(location.blobName).deleteIfExists();
    return result.succeeded;
}

/** All images saved for one blog slug, in one storage or both. */
export async function listImages(slug: string, storage?: ImageStorage): Promise<StoredImage[]> {
    const images: StoredImage[] = [];

    if (!storage || storage === "server") {
        const dir = path.join(LOCAL_ROOT, slug);
        const names = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
            if (error.code === "ENOENT") return [] as string[];
            throw error;
        });
        for (const name of names) {
            const url = `${LOCAL_URL_PREFIX}/${slug}/${name}`;
            if (!LOCAL_IMAGE_RE.test(url)) continue;
            const info = await stat(path.join(dir, name)).catch(() => null);
            if (!info?.isFile()) continue;
            images.push({
                url,
                storage: "server",
                name,
                size: info.size,
                contentType: ALLOWED[path.extname(name).slice(1)],
                updatedAt: info.mtime.toISOString(),
            });
        }
    }

    if ((!storage || storage === "cloud") && isCloudConfigured()) {
        const container = await cloudContainer();
        const base = await cloudBaseUrl();
        for await (const blob of container.listBlobsFlat({ prefix: `${slug}/` })) {
            images.push({
                url: `${base}/${blob.name}`,
                storage: "cloud",
                name: blob.name.slice(slug.length + 1),
                size: blob.properties.contentLength ?? 0,
                contentType: blob.properties.contentType ?? "",
                updatedAt: blob.properties.lastModified?.toISOString() ?? null,
            });
        }
    } else if (storage === "cloud") {
        throw new ImageError("Cloud storage isn't set up on this server yet.", 503, "CLOUD_NOT_CONFIGURED");
    }

    return images.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
}

/** Turns storage errors into a safe API error, keeping details in the server log. */
export function storageFailure(error: unknown): ImageError {
    if (error instanceof ImageError) return error;
    console.error("[blog-images:storage]", error);
    return new ImageError("Couldn't reach image storage. Please try again.", 502, "STORAGE_ERROR");
}
