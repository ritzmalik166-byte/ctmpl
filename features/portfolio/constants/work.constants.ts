/**
 * The portfolio's work: every creative in public/portfolio, filed by what its
 * file name says it is (social-*, ooh-*, print-*, brochure-*, stationery-*,
 * logo-*, site-*, film-*, walk-*). To add a piece, drop the file in its folder
 * and add its number below; to name a piece, add it to `TITLES`.
 *
 * (public/portfolio/print is a copy of the print-* files in creatives/, so only
 * those are used.)
 */

export type CategoryId = "social" | "ooh" | "print" | "brochure" | "stationery" | "logo" | "site" | "film" | "walk";

/** What a piece is: a still, a website (with its full page to scroll) or a film (a still from it, or the film itself). */
export type WorkKind = "image" | "site" | "film";

export type WorkCategory = {
  id: CategoryId;
  /** The tab and folder name. */
  label: string;
  /** One piece's name ("Hoarding 07"). */
  singular: string;
  kind: WorkKind;
  /** The folder's paper colour, and its tab's. */
  paper: string;
  tab: string;
  /** One line on the folder. */
  blurb: string;
  /** Which pieces the folder fans out (their numbers). */
  cover: readonly number[];
};

export type WorkItem = {
  /** e.g. "ooh-7". */
  id: string;
  category: CategoryId;
  kind: WorkKind;
  number: number;
  title: string;
  /** The picture (4:5). */
  src: string;
  /** A website's full page (650 × 1699, the page centred on a margin), for the viewer. */
  full?: string;
  /** Just the page, cropped out of `full` (scripts/portfolio/pages.py), for the scroll on hover. */
  page?: { src: string; width: number; height: number };
  /** A film's video file, when there is one (it then plays in the viewer, on a click). */
  video?: string;
  /** Or the film's YouTube video id (the part after "v=" or "youtu.be/"). */
  youtube?: string;
  /** The film's width ÷ height (16 / 9 when not given; 9 / 16 for a vertical reel). */
  aspect?: number;
};

export const workCategories: readonly WorkCategory[] = [
  {
    id: "social",
    label: "Social media",
    singular: "Social post",
    kind: "image",
    paper: "#f6dccb",
    tab: "#efc9b1",
    blurb: "Feeds, carousels and launch posts that stop the thumb, made for real-estate and lifestyle brands.",
    cover: [20, 1, 16],
  },
  {
    id: "ooh",
    label: "Hoardings & OOH",
    singular: "Hoarding",
    kind: "image",
    paper: "#d9e3e8",
    tab: "#c3d3db",
    blurb: "Highway hoardings, gantries and lit façades, written to be read at 80 km an hour.",
    cover: [16, 2, 11],
  },
  {
    id: "print",
    label: "Newspaper ads",
    singular: "Newspaper ad",
    kind: "image",
    paper: "#efe6d2",
    tab: "#e2d4b6",
    blurb: "Front pages, jackets and full-page launches in The Times of India, Hindustan Times and more.",
    cover: [12, 6, 9],
  },
  {
    id: "brochure",
    label: "Brochures",
    singular: "Brochure",
    kind: "image",
    paper: "#ecd9d6",
    tab: "#e0c4bf",
    blurb: "Project books and coffee-table brochures, laid out page by page and printed to feel.",
    cover: [2, 3, 6],
  },
  {
    id: "stationery",
    label: "Stationery & merch",
    singular: "Stationery",
    kind: "image",
    paper: "#dfe0cd",
    tab: "#cfd1b6",
    blurb: "Cards, envelopes, mugs, caps and kits that carry a brand into every hand it meets.",
    cover: [1, 9, 3],
  },
  {
    id: "logo",
    label: "Brand identity",
    singular: "Logo",
    kind: "image",
    paper: "#ecdcbc",
    tab: "#dfca9d",
    blurb: "Names, marks and identities for townships, towers and the companies that build them.",
    cover: [7, 4, 12],
  },
  {
    id: "site",
    label: "Web design",
    singular: "Website",
    kind: "site",
    paper: "#d9e6dd",
    tab: "#c2d8c9",
    blurb: "Websites that sell a project before the site office opens. Hover one to scroll its page.",
    cover: [1, 4, 3],
  },
  {
    id: "film",
    label: "Brand films",
    singular: "Brand film",
    kind: "film",
    paper: "#e4dcef",
    tab: "#d2c6e3",
    blurb: "Brand films and campaign spots, from the first script to the final grade.",
    cover: [3, 1, 6],
  },
  {
    id: "walk",
    label: "Walk-through videos",
    singular: "Walk-through",
    kind: "film",
    paper: "#f2e3c4",
    tab: "#e8d2a3",
    blurb: "AI-powered and 3D walk-throughs that let buyers step inside a home before it is built.",
    cover: [10, 3, 8],
  },
];

/** The numbers each category's files carry (ooh-13 and ooh-14 are missing). */
const NUMBERS: Record<CategoryId, readonly number[]> = {
  social: range(21),
  ooh: [...range(12), 15, 16, 17, 18, 19],
  print: range(12),
  brochure: range(6),
  stationery: range(14),
  logo: range(12),
  site: range(6),
  film: range(6),
  walk: range(11),
};

/** Where each category's files sit, and their file-name stem. */
const FILES: Record<CategoryId, { dir: string; stem: string }> = {
  social: { dir: "creatives", stem: "social" },
  ooh: { dir: "creatives", stem: "ooh" },
  print: { dir: "creatives", stem: "print" },
  brochure: { dir: "creatives", stem: "brochure" },
  stationery: { dir: "creatives", stem: "stationery" },
  logo: { dir: "brand-identity", stem: "logo" },
  site: { dir: "web-design", stem: "site" },
  film: { dir: "brand-films", stem: "film" },
  walk: { dir: "walk-through-videos", stem: "walk" },
};

/** Pieces with a name of their own (by id); the rest are "Hoarding 07" and so on. */
const TITLES: Partial<Record<string, string>> = {
  "logo-1": "Numax Civil Lines",
  "logo-2": "Kinza Estate",
  "logo-3": "Ashtech Presidential Towers",
  "logo-4": "Opal County",
  "logo-5": "Shubh Anandam",
  "logo-6": "VVIP Madhuban",
  "logo-7": "Lumora Estates",
  "logo-8": "Pincode Infra",
  "logo-9": "Gulshan Empire",
  "logo-10": "GXP · Goa Expressway",
  "logo-11": "Pincode Infra",
  "logo-12": "Highway Greens",
};

/**
 * The brand films and walk-throughs that can play. Either drop the file next to
 * its still (public/portfolio/brand-films/film-1.mp4) and give its path, or give
 * its YouTube id. A film not listed here shows its still only.
 *
 *   "film-1": { video: "/portfolio/brand-films/film-1.mp4" },
 *   "walk-3": { youtube: "dQw4w9WgXcQ" },
 *   "film-4": { youtube: "abc123", aspect: 9 / 16 },   // a vertical reel
 */
const FILMS: Partial<Record<string, Pick<WorkItem, "video" | "youtube" | "aspect">>> = {};

/** The cropped pages' sizes (scripts/portfolio/pages.py prints them). */
const PAGES: Record<number, [number, number]> = { 1: [244, 1699], 2: [332, 1699], 3: [494, 1684], 4: [486, 1699], 5: [404, 1684], 6: [482, 1699] };

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i + 1);
}

/** The order the archive shows them in under "All": the categories taking turns, so every kind of work is near the top. */
function interleave(lists: WorkItem[][]) {
  const out: WorkItem[] = [];
  for (let i = 0; out.length < lists.reduce((n, l) => n + l.length, 0); i++) lists.forEach((l) => l[i] && out.push(l[i]));
  return out;
}

const byCategory = workCategories.map((c) =>
  NUMBERS[c.id].map((number): WorkItem => {
    const { dir, stem } = FILES[c.id];
    const id = `${stem}-${number}`;
    return {
      id,
      category: c.id,
      kind: c.kind,
      number,
      title: TITLES[id] ?? `${c.singular} ${String(number).padStart(2, "0")}`,
      src: `/portfolio/${dir}/${id}.jpg`,
      full: c.kind === "site" ? `/portfolio/${dir}/${id}-full.jpg` : undefined,
      ...(c.kind === "film" ? FILMS[id] : undefined),
      page: c.kind === "site" && PAGES[number] ? { src: `/images/website/portfolio/pages/${id}.webp`, width: PAGES[number][0], height: PAGES[number][1] } : undefined,
    };
  }),
);

export const workItems: readonly WorkItem[] = interleave(byCategory);

export const categoryById = Object.fromEntries(workCategories.map((c) => [c.id, c])) as Record<CategoryId, WorkCategory>;

export const countOf = (id: CategoryId) => NUMBERS[id].length;

/** The folders' pictures: each category's cover pieces. */
export const coverItems = (c: WorkCategory) => c.cover.map((n) => workItems.find((w) => w.category === c.id && w.number === n)!);

/** The two sections' copy. */
export const workStackCopy = {
  eyebrow: "Our work, by medium",
  headline: { before: "Nine drawers, ", highlight: "one studio", after: "." },
  intro: "Every brief we take lands in one of these drawers. Scroll through them, or open one to see everything inside.",
  open: "Open the drawer",
} as const;

export const workArchiveCopy = {
  eyebrow: "The archive",
  headline: { before: "Pick a drawer, see the ", highlight: "work", after: "." },
  all: "All work",
  more: "Show more work",
  note: "Tap any piece to look closer.",
} as const;

/** The event a folder's "Open the drawer" sends to the archive (detail: a CategoryId). */
export const OPEN_DRAWER_EVENT = "portfolio:open-drawer";
