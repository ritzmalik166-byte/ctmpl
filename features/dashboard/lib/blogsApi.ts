/** Client for the blog + blog-image APIs used by the dashboard. */

import { call, jsonInit } from "./request";

export type BlogStatus = "draft" | "published";
export type ImageStorage = "server" | "cloud";

export type CategoryRef = { _id: string; name: string; slug: string } | null;

export type DashboardBlog = {
  id: string;
  title: string;
  slug: string;
  content?: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  tags: { name: string; category: CategoryRef }[];
  category: CategoryRef;
  isActive: boolean;
  blogStatus: BlogStatus;
  isTrending: boolean;
  publishedBy: { _id: string; name: string; role: string } | null;
  totalViews: number;
  uniqueViews: number;
  shares: number;
  createdAt: string;
  updatedAt: string;
};

export type BlogCounts = { all: number; live: number; published: number; drafts: number; hidden: number; trending: number };
export type Pagination = { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };

/** Dashboard tabs → API filters. */
export type BlogView = "all" | "live" | "drafts" | "hidden" | "trending";

export function fetchBlogs(params: { view: BlogView; q: string; page: number; category: string }) {
  const search = new URLSearchParams({ page: String(params.page) });
  if (params.view === "live") {
    search.set("status", "published");
    search.set("active", "true");
  }
  if (params.view === "drafts") search.set("status", "draft");
  if (params.view === "hidden") search.set("active", "false");
  if (params.view === "trending") search.set("trending", "true");
  if (params.q.trim()) search.set("q", params.q.trim());
  if (params.category) search.set("category", params.category);
  return call<{ blogs: DashboardBlog[]; pagination: Pagination; counts: BlogCounts }>(`/api/admin/blogs?${search}`);
}

export function fetchBlog(idOrSlug: string) {
  return call<{ blog: DashboardBlog }>(`/api/admin/blogs/${encodeURIComponent(idOrSlug)}`);
}

export type BlogPayload = {
  title: string;
  slug: string;
  content: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  tags: { name: string; category: string | null }[];
  category: string | null;
  isActive: boolean;
  blogStatus: BlogStatus;
  isTrending: boolean;
};

export function createBlog(payload: BlogPayload) {
  return call<{ message: string; blog: DashboardBlog }>("/api/admin/blogs", jsonInit("POST", payload));
}

export function updateBlog(id: string, changes: Partial<BlogPayload>) {
  return call<{ message: string; blog: DashboardBlog }>(`/api/admin/blogs/${id}`, jsonInit("PATCH", changes));
}

export function deleteBlog(id: string) {
  return call<{ message: string; imageDeleted: boolean }>(`/api/admin/blogs/${id}`, { method: "DELETE" });
}

export type Category = { id: string; name: string; slug: string; isActive: boolean };

export function fetchCategories() {
  return call<{ categories: Category[] }>("/api/admin/categories");
}

/* ---------------- images ---------------- */

export type StoredImage = {
  url: string;
  storage: ImageStorage;
  name: string;
  size: number;
  contentType: string;
  updatedAt: string | null;
  usedBy?: { id: string; slug: string; title: string; as: "cover" | "content" } | null;
};

export const IMAGE_MAX_BYTES = 600 * 1024;
export const IMAGE_ACCEPT = ".jpg,.jpeg,.webp,image/jpeg,image/webp";

/** Same rules as the server, checked before uploading so the user gets instant feedback. */
export function checkImageFile(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!["jpg", "jpeg", "webp"].includes(ext)) return "Only .jpg, .jpeg and .webp images are allowed.";
  if (file.size > IMAGE_MAX_BYTES) return `This image is ${Math.ceil(file.size / 1024)} KB. The limit is 600 KB.`;
  if (file.size === 0) return "This file is empty.";
  return null;
}

export function listImages(slug: string) {
  return call<{ images: StoredImage[] }>(`/api/admin/blog-images?slug=${encodeURIComponent(slug)}`);
}

export function uploadImage(file: File, slug: string, storage: ImageStorage) {
  const form = new FormData();
  form.append("file", file);
  form.append("slug", slug);
  form.append("storage", storage);
  return call<{ message: string; image: StoredImage }>("/api/admin/blog-images", { method: "POST", body: form });
}

export function replaceImage(file: File, oldUrl: string, storage: ImageStorage, slug: string) {
  const form = new FormData();
  form.append("file", file);
  form.append("url", oldUrl);
  form.append("storage", storage);
  form.append("slug", slug);
  return call<{ message: string; image: StoredImage; blogsUpdated: number }>("/api/admin/blog-images", { method: "PUT", body: form });
}

export function deleteImage(url: string) {
  return call<{ message: string }>("/api/admin/blog-images", jsonInit("DELETE", { url }));
}

/* ---------------- helpers ---------------- */

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

export const isLocalImage = (url: string) => url.startsWith("/blogs-images/");

/**
 * The public website address. Set NEXT_PUBLIC_SITE_URL (e.g. https://www.example.com)
 * so links copied from the dashboard point at the live site; otherwise the
 * current address is used.
 */
export function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  return typeof window === "undefined" ? "" : window.location.origin;
}

/** Full link for an image: server images become <site>/blogs-images/…; cloud URLs stay as they are. */
export const absoluteUrl = (url: string) => (url.startsWith("/") ? `${siteUrl()}${url}` : url);

export const formatBytes = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`);

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });
export const formatDate = (value: string | null | undefined) => (value ? dateFmt.format(new Date(value)) : "—");

const relFmt = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function timeAgo(value: string | null | undefined, now = Date.now()) {
  if (!value) return "—";
  const seconds = Math.round((new Date(value).getTime() - now) / 1000);
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let amount = seconds;
  for (const [size, unit] of steps) {
    if (Math.abs(amount) < size) return relFmt.format(Math.round(amount), unit);
    amount /= size;
  }
  return formatDate(value);
}

/** Plain text of the HTML body, for word counts and reading time. */
export function htmlStats(html: string) {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&[a-z#0-9]+;/gi, "x");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { words, minutes: Math.max(1, Math.round(words / 220)) };
}
