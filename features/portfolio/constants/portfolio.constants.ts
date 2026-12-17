import type { Metadata } from "next";
import type { PageHeroProps } from "@/components/website/shared/PageHero";
import heroScene from "@/public/images/website/portfolio/hero-scene.webp";

/** Portfolio (Figma "Portfolio · Desktop", 316:5): the filing room, one drawer per medium. */

export const portfolioMetadata: Metadata = {
  title: "Our Portfolio | Newspaper Ads, Radio and Ad Films | Creative Thinks Media",
  description:
    "Newspaper ads, radio spots and ad films Creative Thinks Media has made for brands across India, filed drawer by drawer.",
};

export const portfolioHero: PageHeroProps = {
  crumb: "Portfolio",
  eyebrow: "Our portfolio",
  headline: { before: "Our work, filed ", highlight: "drawer by drawer", after: "." },
  headlineSize: [62, 66],
  intro: "Newspaper ads, radio spots and ad films we have made for brands across India. Pull out a drawer and Neha will open the case file.",
  actions: [
    { label: "Start a project", href: "/contact-us", width: 185 },
    { label: "See our clients", href: "/clients", width: 185 },
  ],
  tint: "peach",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM filing room: a green filing cabinet with client drawers, an open case file stamped Approved, and Neha in a green blazer beside it.",
    x: 700,
    y: 140,
    width: 640,
    height: 480,
  },
  caption: { text: "Room 04 · The filing room", width: 250 },
};

/** 02 · Filter: one tab per drawer (anchors to the drawers below). */
export const portfolioFilter = {
  tabs: [
    { label: "All work", href: "#all-work", width: 125 },
    { label: "Newspaper ads", href: "#print", width: 168 },
    { label: "Radio", href: "#radio", width: 99 },
    { label: "Ad-film production", href: "#ad-film-production", width: 211 },
  ],
  note: "Each drawer holds a medium. Pick one or browse them all.",
} as const;

/** A piece of work pinned up in a drawer: placed by its top-left in the Figma frame (px), tilted about that corner. */
export type WorkSample = {
  label: string;
  kind: "image" | "video";
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
  /** The picture slot's height (its width is the card's less 24 px). */
  slot: number;
};

export type Drawer = {
  id: string;
  number: string;
  title: { before: string; highlight: string; after: string };
  paragraphs: readonly string[];
  action: { label: string; href: string };
  tint: "cream" | "blush" | "sage";
  /** The section's Figma height. */
  height: number;
};

export const printDrawer: Drawer & { samples: readonly WorkSample[] } = {
  id: "print",
  number: "Drawer 01",
  title: { before: "", highlight: "Newspaper ads", after: "" },
  paragraphs: [
    "Newspaper advertising may be one of the oldest forms of marketing, but it is nowhere near extinction. India became the largest market for newspaper advertising in 2013, publishing and distributing more than 100 million newspaper copies in a single day.",
    "We have helped countless organisations get their message in print at the right time and in the right context. We take print very seriously, and there is an internal joke that our employees bleed printing ink, not merely blood.",
  ],
  action: { label: "View more", href: "/services/newspaper-ad-services" },
  tint: "cream",
  height: 890,
  samples: [
    { label: "Newspaper ad 01", kind: "image", x: 600, y: 96, width: 360, height: 300, rotate: 1.5, slot: 240 },
    { label: "Newspaper ad 02", kind: "image", x: 984, y: 120, width: 354, height: 260, rotate: -1.2, slot: 200 },
    { label: "Newspaper ad 03", kind: "image", x: 600, y: 430, width: 250, height: 330, rotate: -1, slot: 270 },
    { label: "Newspaper ad 04", kind: "image", x: 874, y: 410, width: 464, height: 250, rotate: 1, slot: 190 },
  ],
};

export const radioDrawer: Drawer & {
  spots: readonly { title: string; length: string; x: number; y: number; rotate: number }[];
} = {
  id: "radio",
  number: "Drawer 02",
  title: { before: "", highlight: "Radio", after: "" },
  paragraphs: [
    "Radio became one of the greatest promotional media in India after the first broadcast in 1977. We came into existence after radio was privatised in 2001, and built the creativity and skills to design some of the best radio ads of our era.",
    "Our seasoned voice artists infuse every spot with a hint of enchantment, and our network of radio stations carries them to listeners across the country.",
  ],
  action: { label: "View more", href: "/services/radio" },
  tint: "blush",
  height: 800,
  spots: [
    { title: "Radio spot 01 · Real estate launch", length: "0:30", x: 620, y: 110, rotate: 1 },
    { title: "Radio spot 02 · Festive offer", length: "0:20", x: 660, y: 260, rotate: -0.8 },
    { title: "Radio spot 03 · Live read", length: "0:45", x: 620, y: 410, rotate: 0.6 },
    { title: "Radio spot 04 · Sponsored show", length: "0:30", x: 660, y: 560, rotate: -1 },
  ],
};

export const filmDrawer: Drawer & { samples: readonly WorkSample[] } = {
  id: "ad-film-production",
  number: "Drawer 03",
  title: { before: "", highlight: "Ad-film", after: " production" },
  paragraphs: [
    "Ad films reach the largest section of the masses, so every frame needs utmost audio visual creativity.",
    "Script writers chart the magic on paper, actors breathe life into it, musicians score it and editors blend it all into the final film. Working with versatile clients has sharpened our skills in producing astounding advertisements.",
  ],
  action: { label: "View more", href: "/services" },
  tint: "sage",
  height: 820,
  samples: [
    { label: "Ad film 01 · TVC", kind: "video", x: 600, y: 96, width: 738, height: 330, rotate: 0.8, slot: 270 },
    { label: "Ad film 02", kind: "video", x: 600, y: 460, width: 357, height: 230, rotate: -1, slot: 170 },
    { label: "Ad film 03", kind: "video", x: 981, y: 460, width: 357, height: 230, rotate: 1, slot: 170 },
  ],
};

/** CTA · Meeting room. */
export const portfolioCta = {
  eyebrow: "Next case file",
  headline: { before: "Your campaign could be the ", highlight: "next case file", after: "." },
  tint: "blue",
} as const;
