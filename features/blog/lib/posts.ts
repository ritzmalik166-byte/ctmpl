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

/** The live posts (active and published), newest first; `limit` caps how many. Throws if the database fails. */
async function findLivePosts(limit?: number): Promise<BlogPost[]> {
  await connectDB();
  const query = Blog.find(PUBLIC_FILTER)
    .select("slug title image metaDescription content category totalViews createdAt")
    .sort({ createdAt: -1, _id: -1 })
    .populate({ path: "category", select: "name" });
  if (limit) query.limit(limit);
  const docs = await query.lean();
  return docs.map(toCard);
}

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
    const posts = await findLivePosts();
    if (posts.length) return posts;
  } catch (error) {
    console.error("[blog:list]", error);
  }
  return [...samplePosts];
}

/**
 * The latest `limit` live posts, newest first: real posts only, never the
 * samples (empty when there are none or the database is unreachable). Used by
 * the home page's "Fresh from our minds" board. Cached; tagged `blogs`.
 */
export async function getLatestPosts(limit = 8): Promise<BlogPost[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs");

  try {
    return await findLivePosts(limit);
  } catch (error) {
    console.error("[blog:latest]", error);
    return [];
  }
}
