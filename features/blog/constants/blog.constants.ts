import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import agency from "@/public/images/website/home/pinboard/blogs/blog-agency.webp";
import artists from "@/public/images/website/home/pinboard/blogs/blog-artists.webp";
import events from "@/public/images/website/home/pinboard/blogs/blog-events.webp";
import print from "@/public/images/website/home/pinboard/blogs/blog-print.webp";
import production from "@/public/images/website/home/pinboard/blogs/blog-production.webp";
import radio from "@/public/images/website/home/pinboard/blogs/blog-radio.webp";
import realEstate from "@/public/images/website/home/pinboard/blogs/blog-real-estate.webp";
import reels from "@/public/images/website/home/pinboard/blogs/blog-reels.webp";
import type { BlogPost, Topic } from "../types";

/** Sample notes open the one dummy post (features/blog-post/lib/samples.ts). */
export const DUMMY_POST_SLUG = "how-to-plan-an-integrated-marketing-campaign";
export const DUMMY_POST_HREF = `/${DUMMY_POST_SLUG}`;

/**
 * /blog: "The writers' room", an office floor where notes are typed, pinned
 * up and filed. The notes come from the database (features/blog/lib/posts.ts);
 * the sample notes below show only while it has no live posts.
 */

export const blogMetadata: Metadata = pageMetadata({
  path: "/blog",
  title: "Latest Trending Blog & Article - Creative Thinks Media",
  description:
    "Find out the most relevant blogging statistics - Creative Thinks Media Latest Blogs, News, techniques on Seo, Business, Tech & Digital Media.",
  keywords: [
    "latest trending blog",
    "trending articles",
    "Creative Thinks Media blog",
    "blogging statistics",
    "SEO techniques",
    "business blog",
    "tech news",
    "digital media blog",
  ],
});

/** 01 · Hero: copy beside the thinker under the search bar. */
export const blogHero = {
  crumb: "Blog",
  eyebrow: "The writers' room",
  headline: { before: "Notes from the ", highlight: "CTM desk", after: "." },
  intro: "Ideas, how-tos and honest answers on marketing, advertising and brand building, typed up by the people who do the work every day.",
  actions: [
    { label: "Read the latest", href: "#latest-note" },
    { label: "Browse the board", href: "#all-notes" },
  ],
  alt: "Paper-craft thinker on a bean bag with his laptop, chin in hand: above his head a search bar types marketing questions and our blog posts on each one drop in as the results.",
} as const;

/**
 * The searches typed over the thinker's head (generic questions, never post
 * titles). Each one pulls the three posts whose title, topic or summary use
 * its `terms` most; posts with no match fill in, newest first.
 */
export const heroSearches = [
  { query: "brand building ideas", terms: ["brand", "logo", "rebrand", "launch", "identity", "creative", "design"] },
  { query: "digital marketing tips", terms: ["digital", "google ads", "lead", "whatsapp", "marketing", "online", "website"] },
  { query: "advertising ideas that work", terms: ["advertis", "ads", "newspaper", "radio", "jingle", "campaign", "print"] },
  { query: "seo tips for small business", terms: ["seo", "search", "google", "business profile", "ranking", "keyword"] },
  { query: "social media content plan", terms: ["social", "instagram", "reels", "content", "calendar", "video"] },
  { query: "real estate marketing", terms: ["real estate", "property", "flats", "project", "homes", "builder"] },
] as const;


/** Topic of a post with no category (the imported WordPress posts). */
export const GENERAL_TOPIC = "General";

/** Cover for a post without an image. */
export const FALLBACK_COVER = agency;

/** Sample notes, newest first: shown only while the blog has no live posts. */
export const samplePosts: readonly BlogPost[] = [
  {
    slug: "graphic-design-agency-delhi-founder-meeting",
    topic: "Creative",
    title: "Graphic design agency in Delhi: what a founder learned in one meeting",
    excerpt:
      "A founder walked in with a logo, a deadline and no brand. Here is what happened next, and what it means when you choose a design agency.",
    date: "4 Dec 2026",
    readTime: 6,
    author: "The CTM design desk",
    cover: agency,
    reads: 2840,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "reels-that-sell-flats",
    topic: "Real estate",
    title: "Reels that sell flats: six shots every project launch needs",
    excerpt: "Buyers scroll before they visit. The six shots that make a site visit feel booked before anyone calls the sales team.",
    date: "28 Nov 2026",
    readTime: 5,
    author: "The production floor",
    cover: realEstate,
    reads: 3910,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "seo-in-2027-what-still-works",
    topic: "SEO",
    title: "SEO in 2027: what still works when answers come from AI",
    excerpt: "Search is turning into answers. Clean pages, honest FAQs and real expertise are how your brand gets quoted, not skipped.",
    date: "21 Nov 2026",
    readTime: 8,
    author: "The growth room",
    cover: reels,
    reads: 5120,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "radio-jingle-that-sticks",
    topic: "Agency",
    title: "How to write a radio jingle people hum in the lift",
    excerpt: "Seven seconds, one hook, your name twice. The rules we follow on the radio floor, with three jingles taken apart.",
    date: "14 Nov 2026",
    readTime: 4,
    author: "On air, floor 02",
    cover: radio,
    reads: 1760,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "instagram-calendar-small-brands",
    topic: "Social media",
    title: "A 30-day Instagram calendar a small brand can actually keep",
    excerpt: "Three posts a week, one reel, one story a day. A plan built for a team of one, with every slot already named.",
    date: "7 Nov 2026",
    readTime: 7,
    author: "The social desk",
    cover: artists,
    reads: 4380,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "newspaper-ads-still-work",
    topic: "Agency",
    title: "Do newspaper ads still work? What our print desk sees every week",
    excerpt: "Classifieds, display and inserts: who still reads the morning paper, and how to write an ad they will not turn past.",
    date: "31 Oct 2026",
    readTime: 6,
    author: "The print desk",
    cover: print,
    reads: 2210,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "corporate-film-brief",
    topic: "Production",
    title: "The one-page brief that saves a corporate film shoot",
    excerpt: "Most reshoots start with a vague brief. Here is the single page we ask every client to fill in before the camera rolls.",
    date: "24 Oct 2026",
    readTime: 5,
    author: "Now shooting, floor 03",
    cover: production,
    reads: 1490,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "google-ads-budget-real-estate",
    topic: "Digital",
    title: "Google Ads for real estate: where the first ₹50,000 should go",
    excerpt: "Brand terms, location searches and a landing page that loads in two seconds. How we split a launch budget, line by line.",
    date: "17 Oct 2026",
    readTime: 9,
    author: "The growth room",
    cover: realEstate,
    reads: 3330,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "brand-launch-event-checklist",
    topic: "Creative",
    title: "Launch day checklist: 40 things to tick before the ribbon is cut",
    excerpt: "Stage, sound, press kit, the backup mic nobody packs. Our launch checklist, sorted by the week each item is due.",
    date: "10 Oct 2026",
    readTime: 6,
    author: "The creative floor",
    cover: events,
    reads: 1980,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "whatsapp-leads-follow-up",
    topic: "Digital",
    title: "From ad click to WhatsApp: following up a lead in five minutes",
    excerpt: "Leads cool in minutes, not days. The replies, templates and routines that turn a form fill into a site visit.",
    date: "3 Oct 2026",
    readTime: 5,
    author: "The growth room",
    cover: agency,
    reads: 2670,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "logo-refresh-not-rebrand",
    topic: "Creative",
    title: "Refresh, not rebrand: when your logo only needs a haircut",
    excerpt: "Customers love what they recognise. How to tell if your brand needs a tidy-up or a full rethink, with five before-and-afters.",
    date: "26 Sep 2026",
    readTime: 4,
    author: "The CTM design desk",
    cover: artists,
    reads: 1340,
    href: DUMMY_POST_HREF,
  },
  {
    slug: "local-seo-google-business-profile",
    topic: "SEO",
    title: "Your Google Business Profile is your new shop front",
    excerpt: "Photos, posts, answers and reviews: the weekly fifteen minutes that put a local business on the map, literally.",
    date: "19 Sep 2026",
    readTime: 5,
    author: "The growth room",
    cover: reels,
    reads: 3050,
    href: DUMMY_POST_HREF,
  },
];

/** Paper colour per known topic (cards, tabs and stamps). */
const TOPIC_PAPER: Record<string, string> = {
  General: "#efe6d2",
  Agency: "#fbe7a1",
  Digital: "#cfdff0",
  Creative: "#f7cfc0",
  SEO: "#cfe3c6",
  "Social media": "#e6d6ef",
  "Real estate": "#f3dcc2",
  Production: "#d9e4e8",
};
const SPARE_PAPER = ["#fbe7a1", "#cfdff0", "#f7cfc0", "#cfe3c6", "#e6d6ef", "#f3dcc2", "#d9e4e8"];

/** Paper colour for any topic: a set colour for known ones, a steady pick from the palette otherwise. */
export function topicPaper(topic: Topic): string {
  if (TOPIC_PAPER[topic]) return TOPIC_PAPER[topic];
  let hash = 0;
  for (const ch of topic) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SPARE_PAPER[hash % SPARE_PAPER.length];
}

/** 03 · The board. */
export const board = {
  eyebrow: "The notice board",
  headline: { before: "Every note, ", highlight: "pinned up", after: " for you." },
  lead: "Pick a folder or search the board, then flip through it a sheet at a time with the arrows, the numbers or a swipe.",
  searchPlaceholder: "Search the board…",
} as const;

/** 04 · The filing cabinet: most read this month. */
export const cabinet = {
  eyebrow: "Most read this month",
  headline: { before: "Pulled from the ", highlight: "filing cabinet", after: " most." },
  lead: "The notes people come back for. Open a drawer to see what is inside.",
} as const;

/** 05 · The in-tray: newsletter (a demo for now; nothing is sent). */
export const inTray = {
  eyebrow: "The in-tray",
  headline: { before: "New notes, straight to your ", highlight: "inbox", after: "." },
  lead: "One email a fortnight with the newest notes from the desk. No spam, no forwards, unsubscribe in one click.",
  placeholder: "you@company.com",
  button: "Drop it in the tray",
  thanks: "You're on the list. The next note lands in your inbox.",
} as const;

/** CTA · Meeting room. */
export const blogCta = {
  eyebrow: "Write to us",
  headline: { before: "Want a note on your topic? ", highlight: "Ask us", after: "." },
  tint: "blue",
  action: { label: "Suggest a topic", href: "/contact-us" },
} as const;
