import { floorHref, floors as serviceFloors, type FloorSlug } from "@/features/service-floor/constants/floors";

export const whatWeMakeCopy = {
  label: "What we make",
  heading: "Ten floors. Pick one and ride up.",
  intro: "Tell us what you need and we'll take you to the right floor, or to several at once.",
  /** Under the lobby, with a button down to the contact form. */
  closing: "Not sure which floor? Ask at reception.",
  cta: { label: "Talk to us", href: "#start-a-conversation" },
  directoryTitle: "Building directory",
  /** "10 floors", beside the directory's title. */
  floorCount: (count: number) => `${count} floors`,
  /** Over the floor the lift is at: "Floor 01 · Now showing". */
  nowShowing: (floor: number) => `Floor ${String(floor).padStart(2, "0")} · Now showing`,
  nextFloor: "Next floor",
  /** The link to the floor's service page. */
  visit: "Explore the service",
  aiTag: "AI-powered",
  comingSoon: "Studio opening soon",
} as const;

export type Floor = {
  number: number;
  /** The service page's slug: its scene, hover prop and cursor are picked by it. */
  slug: FloorSlug;
  name: string;
  /** The service page the floor's details link to. */
  href: string;
  /** Floors whose work is made with AI get the "AI-POWERED" tag. */
  aiPowered?: boolean;
  /** Shown on the service card when the lift arrives at this floor. */
  description?: string;
};

/** A line about each service, by its page (the floors' names, order and links come from the menu's list, service-floor/constants/floors). */
const descriptions: Record<FloorSlug, string> = {
  "newspaper-ad-services":
    "Newspaper ads planned, written, designed and booked in leading dailies such as The Times of India and Hindustan Times, so your message reads clearly and your brand looks like itself.",
  radio: "Scripts, voice-overs and FM media planning for radio campaigns that build awareness. Radio is where we started, and Red FM 93.5 recognised our work in 2011.",
  "content-marketing": "Blogs, videos, newsletters and social posts your customers want to read, planned around what they search for and written by our in-house team.",
  "web-designing-and-development":
    "Websites, e-commerce stores, landing pages and web apps, designed to look like your brand and built to load fast on every screen. Sketched, designed and coded by our in-house web team.",
  "celebrity-endorsements": "The right famous face for your brand: we shortlist, negotiate and manage celebrities, from the contract to the shoot and the launch.",
  "digital-marketing": "Data-led marketing that brings the right people to your brand and turns visits into leads. We plan it, build it and run it, then report on what moved.",
  "creative-services": "Brand identities, campaign ideas, design and brand films, all made in-house in Noida to help your brand stand out.",
  "influencer-marketing-agency": "Creators your audience already follows, matched to your brand, briefed with care and measured post by post on Instagram and YouTube.",
  "3d-rendering-services": "Photoreal renders, walkthroughs and product visuals that let your buyers see a project before it is built.",
  "ai-services":
    "AI creatives, videos, chatbots and smarter workflows, made with generative AI and refined by our designers and writers so they still feel like your brand. Our generative AI campaign won an AdAura award.",
};

/** Floors whose work is made with AI. */
const AI_POWERED: readonly FloorSlug[] = ["ai-services"];

/** Building directory, top floor first (as on a real lobby board): the same services, names and order as the header and footer menus. */
export const floors: Floor[] = serviceFloors
  .map((f) => ({ number: f.number, slug: f.slug, name: f.name, href: floorHref(f.slug), aiPowered: AI_POWERED.includes(f.slug) || undefined, description: descriptions[f.slug] }))
  .reverse();

export const floorByNumber = (n: number) => floors.find((f) => f.number === n)!;

/** The floor the lift is on when the section loads (doors open). */
export const INITIAL_FLOOR = 1;

/**
 * Lift artwork geometry, in px of the 564 × 815 lift artwork.
 * The lift is drawn at 428px wide, so everything is placed in % / cqw of it.
 */
export const LIFT = {
  width: 564,
  height: 815,
  /** the open car (doors + floor scenes live here) */
  car: { x: 63, y: 173, width: 433, height: 580 },
  /** floor indicator dial above the doors */
  dial: { cx: 278.5, cy: 99.2, dotRadius: 52, needleLength: 64 },
  /** floor 1 sits lower-left on the dial, floor 8 lower-right, 22.3° apart */
  floorAngle: (floor: number) => 168.2 - (floor - 1) * 22.34,
  /** the "FLOOR n" plate */
  label: { cx: 278, cy: 132.5, fontSize: 14 },
  /**
   * The glass shaft round the cabin: a strip of floor slabs (the pit, floors
   * 1–8, the roof: 10 slabs, `pitch` lift-heights apart) slides past as the
   * cabin rides. A floor's slab lines up with the cabin's sill (`sillAt`, of the
   * lift's height) when the cabin is at that floor.
   */
  shaft: {
    pitch: 0.9,
    sillAt: 772 / 815,
    /** the strip's offset (yPercent of its own height) with the cabin at this floor (fractional while riding) */
    yPercent: (floor: number) => ((772 / 815 - (9 - floor) * 0.9) / (10 * 0.9)) * 100,
  },
} as const;
