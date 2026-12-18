import type { StaticImageData } from "next/image";

/** The topic a note is filed under: its category name ("General" when it has none). */
export type Topic = string;

/** One blog post as the /blog cards show it. */
export type BlogPost = {
  slug: string;
  topic: Topic;
  title: string;
  excerpt: string;
  /** "4 Dec 2026" */
  date: string;
  /** Minutes. */
  readTime: number;
  author: string;
  /** A static import (sample notes) or the post's image URL. */
  cover: StaticImageData | string;
  /** Total views (the filing cabinet's "most read"). */
  reads: number;
  href: string;
};
