import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/database/connection";
import { Blog } from "@/database/schema/Blogs.Schema";
import "@/database/schema/Category.Schema";
import { PUBLIC_FILTER } from "@/lib/blog/blogs";
import { isValidSlug } from "@/lib/blog/validators";
import type { PostCard, PublicPost } from "../types";
import { readMinutes } from "./content";
import { findSample, sampleRelated } from "./samples";
import { FALLBACK_COVER } from "@/features/blog/constants/blog.constants";

/* eslint-disable @typescript-eslint/no-explicit-any */
const toPost = (doc: any): PublicPost => ({
  slug: doc.slug,
  title: doc.title,
  content: doc.content ?? "",
  // the imported WordPress posts without a cover use the blog's fallback
  image: doc.image || FALLBACK_COVER.src,
  metaTitle: doc.metaTitle || doc.title,
  metaDescription: doc.metaDescription ?? "",
  metaKeywords: doc.metaKeywords ?? [],
  tags: (doc.tags ?? []).map((t: any) => t?.name).filter(Boolean),
  category: doc.category?.name ? { name: doc.category.name, slug: doc.category.slug } : null,
  totalViews: doc.totalViews ?? 0,
  shares: doc.shares ?? 0,
  isTrending: Boolean(doc.isTrending),
  createdAt: new Date(doc.createdAt).toISOString(),
  updatedAt: new Date(doc.updatedAt ?? doc.createdAt).toISOString(),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const toCard = (p: PublicPost): PostCard => ({
  slug: p.slug,
  href: `/${p.slug}`,
  title: p.title,
  image: p.image,
  metaDescription: p.metaDescription,
  category: p.category,
  createdAt: p.createdAt,
  readTime: readMinutes(p.content),
});

/**
 * A live post by slug (active and published only), or a sample post while the
 * blog has none with that slug. Cached for a few minutes; tagged `blog:<slug>`.
 */
export async function getPost(slug: string): Promise<PublicPost | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs", `blog:${slug}`);

  if (!isValidSlug(slug)) return null;
  try {
    await connectDB();
    const doc = await Blog.findOne({ slug, ...PUBLIC_FILTER })
      .select("-ipAddresses -publishedBy -__v")
      .populate({ path: "category", select: "name slug" })
      .lean();
    if (doc) return toPost(doc);
  } catch (error) {
    console.error("[blog-post:get]", error);
  }
  return findSample(slug);
}

/** Up to three other posts to read next: same category first, then the newest. */
export async function getRelated(post: PublicPost): Promise<PostCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs");

  if (post.sample) return sampleRelated;
  try {
    await connectDB();
    const docs = await Blog.find({ ...PUBLIC_FILTER, slug: { $ne: post.slug } })
      .select("slug title image metaDescription content category createdAt updatedAt")
      .sort({ createdAt: -1 })
      .limit(12)
      .populate({ path: "category", select: "name slug" })
      .lean();
    const all = docs.map(toPost);
    const same = all.filter((p) => post.category && p.category?.slug === post.category.slug);
    return [...same, ...all.filter((p) => !same.includes(p))].slice(0, 3).map(toCard);
  } catch (error) {
    console.error("[blog-post:related]", error);
    return [];
  }
}
