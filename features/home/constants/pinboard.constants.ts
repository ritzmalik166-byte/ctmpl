import type { BlogPost } from "@/features/blog/types";

export const pinboardCopy = {
  label: "Fresh from our minds",
  heading: "Notes pinned up this week.",
  readBlog: "Read the blog",
  readNote: "read the note",
  /** On the article's card, under the rolled-up note. */
  readArticle: "Read the article",
} as const;

/** How each note is pinned: its paper colour, its tilt (deg) and its pin's colour. */
const noteLooks = [
  { paper: "#f3d6c9", tilt: -2, pin: "#d9533f" },
  { paper: "#d8e3ea", tilt: 1.5, pin: "#4f6d82" },
  { paper: "#f6e6c2", tilt: -1, pin: "#5b7a62" },
  { paper: "#dce6d1", tilt: 2, pin: "#d9533f" },
  { paper: "#f6e6c2", tilt: 1.2, pin: "#d9533f" },
  { paper: "#dce6d1", tilt: -1.8, pin: "#4f6d82" },
  { paper: "#f3d6c9", tilt: 2.2, pin: "#5b7a62" },
  { paper: "#d8e3ea", tilt: -1.2, pin: "#d9533f" },
] as const;

/** The board holds this many notes: the latest live blog posts. */
export const PINBOARD_LIMIT = noteLooks.length;

/** The latest blog posts (from the database), each as a pinned note: "Category · 4 Dec 2026", its title, link and cover. */
export function toPinboardNotes(posts: BlogPost[]) {
  return posts.slice(0, PINBOARD_LIMIT).map((post, i) => ({
    tag: `${post.topic} · ${post.date}`,
    title: post.title,
    href: post.href,
    image: post.cover,
    ...noteLooks[i],
  }));
}

export type PinboardNote = ReturnType<typeof toPinboardNotes>[number];
