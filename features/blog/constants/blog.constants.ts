import type { Metadata } from "next";
import type { PageHeroProps } from "@/components/website/shared/PageHero";
import heroScene from "@/public/images/website/blog/hero-scene.webp";

/**
 * Blog (Figma "Blog · Desktop", 316:1332): the latest note, the notice board
 * and the pages. The posts are Figma's sample copy until the blog is wired to
 * the CMS (app/(website)/api/blogs).
 */

export const blogMetadata: Metadata = {
  title: "Blog | Notes from the CTM Desk | Creative Thinks Media",
  description:
    "Ideas, how-tos and honest answers on marketing, advertising and brand building, written by the people at Creative Thinks Media who do the work every day.",
};

export const blogHero: PageHeroProps = {
  crumb: "Blog",
  eyebrow: "Fresh from our minds",
  headline: { before: "Notes from the ", highlight: "CTM desk", after: "." },
  headlineSize: [64, 68],
  intro: "Ideas, how-tos and honest answers on marketing, advertising and brand building, written by the people who do the work every day.",
  actions: [
    { label: "Read the latest", href: "#latest-note", width: 185 },
    { label: "Listen to podcasts", href: "/podcasts", width: 210.8 },
  ],
  tint: "blush",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM notice board: a cork board with eight paper notes pinned up, each the title of a blog post.",
    x: 700,
    y: 150,
    width: 640,
    height: 460,
  },
  caption: { text: "Room 07 · The notice board", width: 260 },
};

/** 02 · Featured note, and the topics to browse by under it. */
export const featuredNote = {
  eyebrow: "Latest note",
  post: {
    category: "Design",
    date: "4 Dec 2026",
    title: "Graphic design agency in Delhi: what a founder learned in one meeting",
    excerpt:
      "A few years ago, a founder walked into a meeting with a logo, a deadline and no brand. Here is what happened next, and what it means when you choose a graphic design agency in Delhi.",
    href: "#",
    byline: "Written by the CTM team  ·  6 min read",
  },
  readNote: "Read the note →",
  topics: [
    { label: "All", width: 70 },
    { label: "Agency", width: 96 },
    { label: "Digital", width: 104 },
    { label: "Creative", width: 113 },
    { label: "SEO", width: 70 },
    { label: "Social media", width: 147 },
    { label: "Real estate", width: 139 },
  ],
} as const;

/** 03 · All notes: the homepage's notice board, retitled. */
export const allNotes = {
  label: "The notice board",
  heading: "All notes, newest first.",
  action: { label: "Older notes", href: "?page=2" },
} as const;

/** 04 · Pagination: Figma shows page 1 of 27. Each tile is tilted by hand. */
export const pagination = {
  current: 1,
  pages: ["1", "2", "3", "4", "…", "27"],
  tilts: [2, -1, 1, -2, 2, -1, 1, -2],
} as const;

/** CTA · Meeting room. */
export const blogCta = {
  eyebrow: "Write to us",
  headline: { before: "Want a note on your topic? ", highlight: "Ask us", after: "." },
  tint: "blue",
  action: { label: "Suggest a topic", href: "/contact-us" },
} as const;
