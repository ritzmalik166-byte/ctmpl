/**
 * Service page content (Figma "Service · Desktop", 292:532), section by section.
 *
 * Positions marked "lg" are the Figma desktop layout (1440 frame, content
 * column from x 101.5), measured from the frame. Each is a full Tailwind class
 * string so Tailwind sees it. Button `width`s are the Figma pills' widths (from
 * sm up; full width on phones).
 */
import type { Headline } from "@/features/about/components/SectionIntro";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import { siteConfig } from "@/config/site";

/* -------------------------------------------------------------------------- */
/*  01 · Page hero                                                            */
/* -------------------------------------------------------------------------- */
export const heroContent = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
  ],
  eyebrow: "Our services",
  headline: { before: "Seven floors of marketing, ", highlight: "one roof", after: "." } satisfies Headline,
  intro:
    "With growing competition, a great product alone no longer wins the market. It takes brilliantly devised and executed integrated marketing, and that is exactly where we come in.",
  actions: [
    { label: "Pick a floor", href: "#building-directory", variant: "gradient", width: 160 },
    { label: "Start a project", href: "/#start-a-conversation", variant: "paper", width: 185 },
  ],
  sign: ["Welcome to", "Creative Thinks Media"],
  caption: "Reception · Pick a floor",
  sceneAlt:
    "Paper-craft illustration of the CTM reception: a woman in a terracotta blazer holds a book, the receptionist takes a call at the “Welcome to Creative Thinks Media” desk and a colleague leans on it, smiling.",
} as const;

/* -------------------------------------------------------------------------- */
/*  02 · What an ad agency does                                               */
/* -------------------------------------------------------------------------- */
export type RosterNote = {
  label: string;
  items: readonly string[];
  color: PaperColor;
  pin: PinColor;
  /** The pin head's top, from the note's top edge. */
  pinTop: number;
  rotate: number;
  /** Top-left of the 270 × 230 note, unrotated, in the content column (lg). */
  position: string;
};

export const agencyContent = {
  eyebrow: "What an ad agency does",
  headline: { before: "Conventional and digital, ", highlight: "under one roof", after: "." } satisfies Headline,
  paragraphs: [
    "Over eighteen years we have grown into a full service advertising agency for hundreds of clients across industries. Our roster covers conventional tactics such as newspaper, radio, TV commercials and print, and modern digital work such as Facebook, X and Instagram advertising, email marketing and content marketing.",
    "Knowing both worlds helps us understand the psyche of any target market, which leads to out of the box tactics for brand outreach, market penetration and segmentation. Every service on our roster came out of explicit research and extensive brainstorming, and it shows in the results.",
  ],
  notes: [
    {
      label: "Conventional",
      items: ["Newspaper ads", "Radio ads", "TV commercials", "Print advertising", "Events"],
      color: "yellow",
      pin: "terracotta",
      pinTop: -5,
      rotate: 2,
      position: "lg:left-[-4.1px] lg:top-[286.2px]",
    },
    {
      label: "Digital",
      items: ["Facebook & Instagram", "X (Twitter) ads", "Email marketing", "Content marketing", "Search"],
      color: "green",
      pin: "navy",
      pinTop: 3,
      rotate: -2,
      position: "lg:left-[299.9px] lg:top-[292.9px]",
    },
  ] satisfies readonly RosterNote[],
} as const;

/* -------------------------------------------------------------------------- */
/*  03 · The building directory                                               */
/* -------------------------------------------------------------------------- */
export type Floor = {
  number: string;
  title: string;
  text: string;
  /** The card header's paint. */
  header: string;
  rotate: number;
  tapeRotate: number;
  /** Where Figma nudged the card off its grid place (lg), as a CSS `translate`. */
  nudge: string;
};

export const directoryContent = {
  eyebrow: "The building directory",
  headline: { before: "Tell us what you need. We will take you to the ", highlight: "right floor", after: "." } satisfies Headline,
  floorLabel: "Floor",
  linkLabel: "Know more",
  linkHref: "/#start-a-conversation",
  floors: [
    {
      number: "01",
      title: "Print",
      text: "Alluring ad copies and creative illustrations that tell the story of your brand, products and services.",
      header: "bg-terracotta-deep",
      rotate: 0.75,
      tapeRotate: 2.2,
      nudge: "-1.9px 2.5px",
    },
    {
      number: "02",
      title: "Radio",
      text: "Our radio experts are driven to create audio that is music to the ears.",
      header: "bg-marker-navy",
      rotate: -0.5,
      tapeRotate: -1.5,
      nudge: "1.6px -1px",
    },
    {
      number: "03",
      title: "Production",
      text: "We understand every detail of commercial production and work miracles within a short span of time.",
      header: "bg-[#8d957b]",
      rotate: 0.5,
      tapeRotate: 1.5,
      nudge: "-2.6px 2px",
    },
    {
      number: "04",
      title: "Event management",
      text: "An event builds the perfect emotional bond and gives your audience a new perspective on your brand.",
      header: "bg-[#c9a472]",
      rotate: -1,
      tapeRotate: -1.2,
      nudge: "1.3px -2px",
    },
    {
      number: "05",
      title: "Artist management",
      text: "The bridge between artists and the corporations that need their endorsements.",
      header: "bg-terracotta-deep",
      rotate: 0.75,
      tapeRotate: 2.2,
      nudge: "-2.4px 2.5px",
    },
    {
      number: "06",
      title: "Digital marketing",
      text: "Tested, analytically proven, cost effective and conversion oriented strategies for outreach and leads.",
      header: "bg-marker-navy",
      rotate: -0.5,
      tapeRotate: -1.5,
      nudge: "1.2px -1px",
    },
    {
      number: "07",
      title: "Creative agency",
      text: "Brand identity, campaign concepts, design, social creatives and storytelling that bring your brand to life.",
      header: "bg-[#8d957b]",
      rotate: 0.5,
      tapeRotate: 1.5,
      nudge: "-2.7px 2px",
    },
  ] satisfies readonly Floor[],
} as const;

/* -------------------------------------------------------------------------- */
/*  04 · Why choose our services                                              */
/* -------------------------------------------------------------------------- */
export type Reason = {
  title: string;
  text: string;
  color: PaperColor;
  pin: PinColor;
  rotate: number;
  /** Top-left of the 396 × 200 note, unrotated, in the content column (lg). */
  position: string;
  /** The pin head's top-left, from the note's box (unrotated). */
  pinAt: { x: number; y: number };
};

export const reasonsContent = {
  eyebrow: "Why should you choose our services?",
  headline: { before: "Apart from the fact that we are ", highlight: "simply the best", after: "." } satisfies Headline,
  intro: "Here are a few more reasons to choose us for your brand and organisation.",
  reasons: [
    {
      title: "Team of professionals",
      text: "Experts across marketing, advertising and management take care of every campaign from foundation to conclusion.",
      color: "yellow",
      pin: "red",
      rotate: 1.5,
      position: "lg:left-[-2.7px] lg:top-[306.6px]",
      pinAt: { x: 194.2, y: -3.6 },
    },
    {
      title: "Extensive support",
      text: "Founded on serving the best or nothing, we stay flexible with deliverables and walk the extra mile for your satisfaction.",
      color: "pink",
      pin: "navy",
      rotate: -1.2,
      position: "lg:left-[422.1px] lg:top-[297.3px]",
      pinAt: { x: 189.4, y: 5.7 },
    },
    {
      title: "Creative, unorthodox thinking",
      text: "We brainstorm as many wild ideas as possible before landing on the best one.",
      color: "green",
      pin: "tan",
      rotate: 0.8,
      position: "lg:left-[838.6px] lg:top-[304.2px]",
      pinAt: { x: 192.9, y: -1.2 },
    },
    {
      title: "Wide range of services",
      text: "Conventional and digital marketing, advertising and media management, all under one roof, so you can focus on your core business.",
      color: "blue",
      pin: "green",
      rotate: -1.6,
      position: "lg:left-[2.7px] lg:top-[565.9px]",
      pinAt: { x: 188.8, y: 7.1 },
    },
    {
      title: "Eighteen years of excellence",
      text: "Every unexpected failure taught us something, and those lessons sharpened our skills to serve nothing but the best.",
      color: "yellow",
      pin: "red",
      rotate: 1.5,
      position: "lg:left-[417.3px] lg:top-[576.6px]",
      pinAt: { x: 194.2, y: -3.6 },
    },
  ] satisfies readonly Reason[],
} as const;

/* -------------------------------------------------------------------------- */
/*  05 · Start a conversation                                                 */
/* -------------------------------------------------------------------------- */
export const meetingRoomContent = {
  eyebrow: "Start a conversation",
  headline: { before: "Have a brief? The ", highlight: "meeting room", after: " is free." } satisfies Headline,
  intro:
    "Fill in the request and the sign on the door flips to yours. Someone from the team will call or write within a working day.",
  card: {
    label: "CALL · MAIL · VISIT",
    phones: [
      { text: "+91 7290002168", href: "tel:+917290002168" },
      { text: "+91 9811965550", href: "tel:+919811965550" },
    ],
    email: { text: "ritz@creativethinksmedia.com", href: "mailto:ritz@creativethinksmedia.com" },
    actions: [
      { label: "Book the meeting room", href: "/#start-a-conversation", variant: "gradient", width: 230 },
      { label: "WhatsApp us", href: siteConfig.contact.whatsappUrl, variant: "paper", width: 170, external: true },
    ],
    address: "7th Floor, Tower A2, Corporate Park, Sector 142, Noida",
  },
} as const;
