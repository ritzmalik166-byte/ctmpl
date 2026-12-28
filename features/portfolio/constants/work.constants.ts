/**
 * The portfolio's work: every creative in public/portfolio, filed by what its
 * file name says it is (social-*, ooh-*, print-*, brochure-*, stationery-*,
 * logo-*, site-*, film-*, walk-*, radio-*). To add a piece, drop the file in its folder
 * and add its number below; to name a piece, add it to `TITLES`.
 *
 * (public/portfolio/print is a copy of the print-* files in creatives/, so only
 * those are used.)
 */

export type CategoryId = "social" | "ooh" | "print" | "radio" | "brochure" | "stationery" | "logo" | "site" | "film" | "walk";

/** What a piece is: a still, a website (with its full page to scroll) or a film (a still from it, or the film itself). */
export type WorkKind = "image" | "site" | "film";

export type WorkCategory = {
  id: CategoryId;
  /** The tab and folder name. */
  label: string;
  /** What one piece is called ("Hoarding"), beside its client's name. */
  singular: string;
  kind: WorkKind;
  /** What its pieces are counted in ("7 spots"); "films" or "pieces" when not given. */
  unit?: string;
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
    id: "radio",
    label: "Radio",
    singular: "Radio spot",
    kind: "film",
    unit: "spots",
    paper: "#dcdff0",
    tab: "#c6cbe5",
    blurb: "Radio commercials for real-estate brands, scripted, voiced and mixed for FM. Press play and listen.",
    cover: [1, 2, 3],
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
  radio: range(7),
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
  radio: { dir: "radio", stem: "radio" },
  brochure: { dir: "creatives", stem: "brochure" },
  stationery: { dir: "creatives", stem: "stationery" },
  logo: { dir: "brand-identity", stem: "logo" },
  site: { dir: "web-design", stem: "site" },
  film: { dir: "brand-films", stem: "film" },
  walk: { dir: "walk-through-videos", stem: "walk" },
};

/** Whose work each piece is: the client or project named on the artwork itself (by id). One without a name here falls back to "Hoarding 07". */
const TITLES: Partial<Record<string, string>> = {
  "social-1": "Roots Courtyard 2",
  "social-2": "Lumora Avacasa",
  "social-3": "Onyx by Splendor",
  "social-4": "Fab Luxe by Forbes",
  "social-5": "Gulshan, Wave City",
  "social-6": "Grace Resilviaa",
  "social-7": "Highway Greens",
  "social-8": "Highway Greens",
  "social-9": "Highway Greens",
  "social-10": "Highway Greens",
  "social-11": "Highway Greens",
  "social-12": "Highway Greens",
  "social-13": "GHD Group",
  "social-14": "Highway Greens",
  "social-15": "Highway Greens",
  "social-16": "Mansha Group",
  "social-17": "Mansha Oasis",
  "social-18": "Mansha Oasis",
  "social-19": "Fairfox EON",
  "social-20": "Renox Thrive",
  "social-21": "Renox Thrive",
  "ooh-1": "Fab Luxe by Forbes",
  "ooh-2": "RudraDhara",
  "ooh-3": "GHD Group",
  "ooh-4": "Presidential Towers",
  "ooh-5": "Gulshan",
  "ooh-6": "Onyx by Splendor",
  "ooh-7": "Onyx Zewar Lane",
  "ooh-8": "Highway Greens",
  "ooh-9": "Highway Greens",
  "ooh-10": "Northwind Estates",
  "ooh-11": "Gulshan Empire",
  "ooh-12": "Lumora Avacasa",
  "ooh-15": "Renox Thrive",
  "ooh-16": "Risland Sky Mansion",
  "ooh-17": "Risland Sky Mansion",
  "ooh-18": "Risland Sky Mansion",
  "ooh-19": "Navrang Square",
  "print-1": "Ashtech Group",
  "print-2": "Presidential Towers",
  "print-3": "Gulshan",
  "print-4": "Presidential Towers",
  "print-5": "Lumora Avacasa",
  "print-6": "Contenaissance",
  "print-7": "GHD Group, Goa",
  "print-8": "GHD Velvet Vista",
  "print-9": "Gulshan Empire",
  "print-10": "Gulshan Empire",
  "print-11": "Veridia, Wave City",
  "print-12": "Veridia, Wave City",
  "brochure-1": "Kingsun Reserve",
  "brochure-2": "Saffron Arcade",
  "brochure-3": "KB Mart",
  "brochure-4": "Aangan",
  "brochure-5": "Godrej Empire",
  "brochure-6": "Anantram",
  "stationery-1": "Lumora Estates",
  "stationery-2": "Pincode Infra",
  "stationery-3": "Gulshan Empire",
  "stationery-4": "Gulshan Empire",
  "stationery-5": "Blanco Thornton",
  "stationery-6": "Mirage",
  "stationery-7": "Highway Greens",
  "stationery-8": "Kinza Estate",
  "stationery-9": "Highway Greens",
  "stationery-10": "Kinza Estate",
  "stationery-11": "Highway Greens",
  "stationery-12": "Fairfox",
  "stationery-13": "Highway Greens",
  "stationery-14": "Highway Greens",
  "site-1": "My Property Fact",
  "site-2": "Saya Group",
  "site-3": "Nova Vista Education",
  "site-4": "Contenaissance",
  "site-5": "Forbes Global Properties",
  "site-6": "Eldeco La Vida Bella",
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
  "radio-1": "Bhumika",
  "radio-2": "Trident Parktown",
  "radio-3": "ACE",
  "radio-4": "Fairfox EON 01",
  "radio-5": "Fairfox EON 02",
  "radio-6": "Fairfox EON 03",
  "radio-7": "Fairfox EON 04",
  "film-1": "The Power of AI Storytelling",
  "film-2": "Not Just Content. Impact.",
  "film-3": "Client vs Creativity",
  "film-4": "Built Different",
  "film-5": "One Vision, Many Solutions",
  "film-6": "Black or White, Reimagined with AI",
  "walk-1": "RMW Estate",
  "walk-2": "Edelstein",
  "walk-3": "Trevoc Royal Residences",
  "walk-4": "Vedvan Elemental Living",
  "walk-5": "Forbes Global Properties",
  "walk-6": "Laadli Govindvan",
  "walk-7": "Maza Nahin Aaya?",
  "walk-8": "Gulshan",
  "walk-9": "Northwind Estates",
  "walk-10": "Vedvan",
  "walk-11": "GHD",
};

/**
 * The radio spots, brand films and walk-throughs that can play. Either drop the file next to
 * its still (public/portfolio/brand-films/film-1.mp4) and give its path, or give
 * its YouTube id. A film not listed here shows its still only.
 *
 *   "film-1": { video: "/portfolio/brand-films/film-1.mp4" },
 *   "walk-3": { youtube: "dQw4w9WgXcQ" },
 *   "film-4": { youtube: "abc123", aspect: 9 / 16 },   // a vertical reel
 */
const FILMS: Partial<Record<string, Pick<WorkItem, "video" | "youtube" | "aspect">>> = {
  // covers: scripts/portfolio/radio.py (DPQItAErW8E is left out: the same video as 0FEuXXKMwJw)
  "radio-1": { youtube: "F1t40ODePsw" },
  "radio-2": { youtube: "-cfDmTtNJPk" },
  "radio-3": { youtube: "47oa4MSWBwM" },
  "radio-4": { youtube: "0FEuXXKMwJw" },
  "radio-5": { youtube: "h12kFDvzZQA" },
  "radio-6": { youtube: "btUTjBv-FvM" },
  "radio-7": { youtube: "qD6-iVQxZrA" },
  "film-1": { youtube: "iiEgYU72mWg" },
  "film-2": { youtube: "X-i-iN7urcM" },
  "film-3": { youtube: "OT4Dc214r3Q" },
  "film-4": { youtube: "-ih5T6UnZBw" },
  "film-5": { youtube: "Lp3i_u7O79o" },
  "film-6": { youtube: "a1Q9U0ezsyQ" },
  "walk-1": { youtube: "LMz36aAXPus" },
  "walk-2": { youtube: "M6Dm4SiqSsc" },
  "walk-3": { youtube: "XRYVFJ5u_2g" },
  "walk-4": { youtube: "pbXiujM1QjM" },
  "walk-5": { youtube: "T8GtiRWPvKM" },
  "walk-6": { youtube: "ukRR5iNZv4I" },
  "walk-7": { youtube: "xrhEXyUfBVM" },
  "walk-8": { youtube: "hnG-LjQYP5k" },
  "walk-9": { youtube: "TjveWflbrkM" },
  "walk-10": { youtube: "ub6D5lHq6DU" },
  "walk-11": { youtube: "4Z4ZOWnVJ4Y" },
};

/** Whose full page belongs to a website's still, where the files' numbers differ (the pages of 5 and 6 were saved the wrong way round). */
const PAGE_OF: Record<number, number> = { 5: 6, 6: 5 };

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
    const page = PAGE_OF[number] ?? number;
    return {
      id,
      category: c.id,
      kind: c.kind,
      number,
      title: TITLES[id] ?? `${c.singular} ${String(number).padStart(2, "0")}`,
      src: `/portfolio/${dir}/${id}.jpg`,
      full: c.kind === "site" ? `/portfolio/${dir}/${stem}-${page}-full.jpg` : undefined,
      ...(c.kind === "film" ? FILMS[id] : undefined),
      page: c.kind === "site" && PAGES[page] ? { src: `/images/website/portfolio/pages/${stem}-${page}.webp`, width: PAGES[page][0], height: PAGES[page][1] } : undefined,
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
  headline: { before: "Ten drawers, ", highlight: "one studio", after: "." },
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
