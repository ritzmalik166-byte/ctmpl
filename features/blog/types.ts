import type { StaticImageData } from "next/image";

/** The topics a note can be filed under (the board's folder tabs). */
export type Topic = "Agency" | "Digital" | "Creative" | "SEO" | "Social media" | "Real estate" | "Production";

/** One blog post as the website shows it (dummy copy until the blog is wired to the CMS). */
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
  cover: StaticImageData;
  /** How many people read it this month (the filing cabinet's "most read"). */
  reads: number;
  href: string;
};
