import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/database/connection";
import { Blog } from "@/database/schema/Blogs.Schema";
import "@/database/schema/Category.Schema";
import { PUBLIC_FILTER } from "@/lib/blog/blogs";
import { htmlToText, readMinutes } from "@/features/blog-post/lib/content";
import { FALLBACK_COVER, GENERAL_TOPIC, samplePosts } from "../constants/blog.constants";
import type { BlogPost } from "../types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "4 Dec 2026" */
const formatDate = (value: Date | string) => {
  const d = new Date(value);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const clip = (text: string, max = 180) => {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(" ", max);
  return `${text.slice(0, cut > 80 ? cut : max).trim()}…`;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const toCard = (doc: any): BlogPost => ({
  slug: doc.slug,
  topic: doc.category?.name || GENERAL_TOPIC,
  title: doc.title,
  excerpt: doc.metaDescription || clip(htmlToText(doc.content ?? "")),
  date: formatDate(doc.createdAt),
  readTime: readMinutes(doc.content ?? ""),
  author: "Creative Thinks Media",
  cover: doc.image || FALLBACK_COVER,
  reads: doc.totalViews ?? 0,
  href: `/${doc.slug}`,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * Every live post (active and published), newest first, shaped for the /blog
 * cards. The HTML body is read only to work out the read time and is not sent
 * to the browser. Cached for a few minutes; tagged `blogs`. Falls back to the
 * sample notes when the database is empty or unreachable.
 */
export async function getBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs");

  try {
    await connectDB();
    const docs = await Blog.find(PUBLIC_FILTER)
      .select("slug title image metaDescription content category totalViews createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .populate({ path: "category", select: "name" })
      .lean();
    if (docs.length) return docs.map(toCard);
  } catch (error) {
    console.error("[blog:list]", error);
  }
  return [...samplePosts];
}
