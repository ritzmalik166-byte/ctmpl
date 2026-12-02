import mongoose from "mongoose";
import { BLOG_STATUSES, type BlogStatus } from "@/database/schema/Blogs.Schema";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 120;
export const BLOGS_PER_PAGE = 10;

const TITLE_MAX = 200;
const META_TITLE_MAX = 120;
const META_DESCRIPTION_MAX = 320;
const KEYWORD_MAX = 60;
const KEYWORDS_MAX_COUNT = 30;
const TAG_MAX = 60;
const TAGS_MAX_COUNT = 20;
const IMAGE_URL_MAX = 2048;
const CONTENT_MAX_BYTES = 2 * 1024 * 1024; // 2 MB of HTML

// A file saved on this server by the image API
export const LOCAL_IMAGE_RE = /^\/blogs-images\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|webp))$/;

export function slugify(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, SLUG_MAX)
        .replace(/-+$/g, "");
}

export function isValidSlug(value: unknown): value is string {
    return typeof value === "string" && value.length <= SLUG_MAX && SLUG_RE.test(value);
}

export function escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Positive integer page number from a query string, defaulting to 1. */
export function parsePage(value: string | null): number {
    const page = Number.parseInt(value ?? "1", 10);
    return Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1;
}

/** Title search text, or null when absent. */
export function parseTitleQuery(value: string | null): string | null {
    const q = value?.trim().slice(0, 100);
    return q ? q : null;
}

// -------------------------------------------------------------------------

export type BlogInput = {
    title: string;
    slug: string;
    content: string;
    image: string;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    tags: { name: string; category: mongoose.Types.ObjectId | null }[];
    category: mongoose.Types.ObjectId | null;
    isActive: boolean;
    blogStatus: BlogStatus;
    isTrending: boolean;
};

type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

type Field<T> = { value?: T; error?: string };

function text(raw: unknown, label: string, max: number, min = 1): Field<string> {
    if (typeof raw !== "string") return { error: `${label} is required` };
    const value = raw.trim();
    if (value.length < min) return { error: min > 1 ? `${label} must be at least ${min} characters` : `${label} is required` };
    if (value.length > max) return { error: `${label} must be ${max} characters or fewer` };
    return { value };
}

function content(raw: unknown): Field<string> {
    // HTML from the editor is kept byte-for-byte; only emptiness and size are checked.
    if (typeof raw !== "string" || raw.trim().length === 0) return { error: "Content is required" };
    if (Buffer.byteLength(raw, "utf8") > CONTENT_MAX_BYTES) return { error: "Content is larger than 2 MB" };
    return { value: raw };
}

function image(raw: unknown): Field<string> {
    if (typeof raw !== "string" || !raw.trim()) return { error: "Image URL is required. Upload an image first and paste its URL." };
    const value = raw.trim();
    if (value.length > IMAGE_URL_MAX) return { error: "Image URL is too long" };
    if (LOCAL_IMAGE_RE.test(value)) return { value };
    try {
        const url = new URL(value);
        if (url.protocol !== "https:") return { error: "Image URL must use https" };
        if (!/\.(jpe?g|webp)$/i.test(url.pathname)) return { error: "Image must be a .jpg, .jpeg or .webp file" };
        return { value };
    } catch {
        return { error: "Image must be an uploaded image path (/blogs-images/…) or an https URL" };
    }
}

function keywords(raw: unknown): Field<string[]> {
    const list = typeof raw === "string" ? raw.split(",") : Array.isArray(raw) ? raw : null;
    if (!list) return { error: "Meta keywords must be a list or a comma-separated string" };
    const seen = new Set<string>();
    const value: string[] = [];
    for (const item of list) {
        if (typeof item !== "string") return { error: "Each meta keyword must be text" };
        const keyword = item.trim();
        if (!keyword) continue;
        if (keyword.length > KEYWORD_MAX) return { error: `Each meta keyword must be ${KEYWORD_MAX} characters or fewer` };
        const key = keyword.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            value.push(keyword);
        }
    }
    if (value.length === 0) return { error: "Add at least one meta keyword" };
    if (value.length > KEYWORDS_MAX_COUNT) return { error: `Use at most ${KEYWORDS_MAX_COUNT} meta keywords` };
    return { value };
}

function objectIdOrNull(raw: unknown, label: string): Field<mongoose.Types.ObjectId | null> {
    if (raw === null || raw === undefined || raw === "") return { value: null };
    if (typeof raw !== "string" || !mongoose.isValidObjectId(raw)) return { error: `${label} is not a valid id` };
    return { value: new mongoose.Types.ObjectId(raw) };
}

function tags(raw: unknown): Field<BlogInput["tags"]> {
    if (raw === undefined || raw === null) return { value: [] };
    if (!Array.isArray(raw)) return { error: "Tags must be a list" };
    if (raw.length > TAGS_MAX_COUNT) return { error: `Use at most ${TAGS_MAX_COUNT} tags` };
    const seen = new Set<string>();
    const value: BlogInput["tags"] = [];
    for (const item of raw) {
        // Accept "seo" or { name: "seo", category: "<id>" }
        const tag = typeof item === "string" ? { name: item } : item && typeof item === "object" ? (item as Record<string, unknown>) : null;
        if (!tag || typeof tag.name !== "string" || !tag.name.trim()) return { error: "Each tag needs a name" };
        const name = tag.name.trim();
        if (name.length > TAG_MAX) return { error: `Each tag must be ${TAG_MAX} characters or fewer` };
        const category = objectIdOrNull(tag.category, "Tag category");
        if (category.error) return { error: category.error };
        if (seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        value.push({ name, category: category.value ?? null });
    }
    return { value };
}

function bool(raw: unknown, label: string): Field<boolean> {
    if (typeof raw !== "boolean") return { error: `${label} must be true or false` };
    return { value: raw };
}

function status(raw: unknown): Field<BlogStatus> {
    if (typeof raw !== "string" || !BLOG_STATUSES.includes(raw as BlogStatus)) {
        return { error: `Status must be one of: ${BLOG_STATUSES.join(", ")}` };
    }
    return { value: raw as BlogStatus };
}

function slugField(raw: unknown): Field<string> {
    if (typeof raw !== "string") return { error: "Slug is required" };
    const value = raw.trim().toLowerCase();
    if (!isValidSlug(value)) return { error: "Slug may only use lowercase letters, numbers and single hyphens (max 120)" };
    return { value };
}

const VALIDATORS: { [K in keyof BlogInput]: (raw: unknown) => Field<BlogInput[K]> } = {
    title: (raw) => text(raw, "Title", TITLE_MAX, 3),
    slug: slugField,
    content,
    image,
    metaTitle: (raw) => text(raw, "Meta title", META_TITLE_MAX),
    metaDescription: (raw) => text(raw, "Meta description", META_DESCRIPTION_MAX),
    metaKeywords: keywords,
    tags,
    category: (raw) => objectIdOrNull(raw, "Category"),
    isActive: (raw) => bool(raw, "isActive"),
    blogStatus: status,
    isTrending: (raw) => bool(raw, "isTrending"),
};

const OPTIONAL_ON_CREATE: Partial<Record<keyof BlogInput, unknown>> = {
    tags: [],
    category: null,
    isActive: false,
    blogStatus: "draft",
    isTrending: false,
};

/** Full validation for POST. A missing slug is generated from the title. */
export function parseCreateBlog(body: Record<string, unknown>): Result<BlogInput> {
    const input = { ...body };
    if ((input.slug === undefined || input.slug === "") && typeof input.title === "string") {
        input.slug = slugify(input.title);
    }
    const errors: Record<string, string> = {};
    const value: Partial<Record<keyof BlogInput, unknown>> = {};
    for (const key of Object.keys(VALIDATORS) as (keyof BlogInput)[]) {
        const raw = input[key] === undefined && key in OPTIONAL_ON_CREATE ? OPTIONAL_ON_CREATE[key] : input[key];
        const field = VALIDATORS[key](raw);
        if (field.error) errors[key] = field.error;
        else value[key] = field.value;
    }
    return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: value as BlogInput };
}

/** Partial validation for PATCH: only the fields that were sent. */
export function parseUpdateBlog(body: Record<string, unknown>): Result<Partial<BlogInput>> {
    const errors: Record<string, string> = {};
    const value: Partial<Record<keyof BlogInput, unknown>> = {};
    for (const key of Object.keys(VALIDATORS) as (keyof BlogInput)[]) {
        if (body[key] === undefined) continue;
        const field = VALIDATORS[key](body[key]);
        if (field.error) errors[key] = field.error;
        else value[key] = field.value;
    }
    if (Object.keys(errors).length) return { ok: false, errors };
    if (Object.keys(value).length === 0) {
        return { ok: false, errors: { body: `Send at least one of: ${Object.keys(VALIDATORS).join(", ")}` } };
    }
    return { ok: true, value: value as Partial<BlogInput> };
}
