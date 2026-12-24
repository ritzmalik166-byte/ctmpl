import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import { footerContent } from "@/config/footer";

/** Contact us (Figma "Contact · Desktop", 316:2046): the front desk, three ways in, the meeting room and the map. */

export const contactMetadata: Metadata = pageMetadata({
  path: "/contact-us",
  title: "Contact Us - Creative Thinks Media | Enquiry Now",
  description:
    "Contact - Creative Thinks Media, If your business needs digital marketing strategies or support, We would be happy to discuss your requirements.",
  keywords: [
    "contact Creative Thinks Media",
    "CTM contact",
    "advertising agency enquiry",
    "digital marketing enquiry",
    "digital marketing strategies",
    "digital marketing support",
  ],
});

const MAP_QUERY = encodeURIComponent("Creative Thinks Media, Tower A2, Corporate Park, Sector 142, Noida");
export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;

/** 01 · Hero: the copy on the left; on the right our front-desk lead tells you how to reach us (Hero.Desk). */
export const contactHero = {
  crumb: "Contact us",
  eyebrow: "Get in touch",
  headline: { before: "", highlight: "Get in touch", after: " with Creative Thinks Media." },
  intro:
    "With years of experience in building marketing and advertising strategies, we can help your brand grow in the right direction, and build the bridge between your products or services and the people who need them.",
  actions: [
    { label: "Book the meeting room", href: "#start-a-conversation" },
    { label: "Call us", href: "tel:+917290002168" },
  ],
  alt: "Illustration: our front-desk lead in a navy blazer, in an armchair with her laptop, smiling as she tells you how to reach Creative Thinks Media: call, email, visit the office or follow us online.",
} as const;

export type DeskChannel = "call" | "email" | "visit" | "follow";

/**
 * What she says for each way in (one speech note, two short lines) and the
 * card that pops out of her laptop for it. The chips under the picture jump
 * to a channel.
 */
export const deskChannels: readonly { key: DeskChannel; chip: string; line: readonly [string, string]; brows?: boolean }[] = [
  { key: "call", chip: "Call", line: ["Hello! Want to talk?", "Just give us a call."], brows: true },
  { key: "email", chip: "Email", line: ["Prefer writing?", "Drop us an email."] },
  { key: "visit", chip: "Visit", line: ["Or come over for chai", "at Sector 142, Noida."], brows: true },
  { key: "follow", chip: "Follow", line: ["And follow us for", "the daily scoop!"] },
];

/** What the four cards show. */
export const deskCards = {
  call: {
    who: "CTM front desk",
    numbers: [
      { label: "+91 72900 02168", dial: "+917290002168" },
      { label: "+91 98119 65550", dial: "+919811965550" },
    ],
  },
  email: {
    to: "ritz@creativethinksmedia.com",
    subject: "Let's work together",
    body: "Hi CTM team, we're planning our next campaign and would love your ideas. When can we talk?",
    href: "mailto:ritz@creativethinksmedia.com?subject=Let%27s%20work%20together",
  },
  visit: {
    name: "Creative Thinks Media",
    floor: "Tower A2 · 7th floor",
    address: "Corporate Park, Sector 142, Noida",
    eta: "12 min",
    href: MAP_URL,
  },
  follow: { handle: "@ritzmediaworld" },
} as const;

/** 02 · Contact info: a pinned card per way in. */
export const contactInfo = {
  eyebrow: "Contact info",
  headline: { before: "Three ways to ", highlight: "reach the studio", after: "." },
  cards: [
    {
      kind: "visit",
      label: "Address",
      title: "Visit us",
      lines: ["7th Floor, Tower A2, Corporate Park, Sector 142, Noida, Uttar Pradesh, India."],
      link: { label: "Get directions →", href: MAP_URL, external: true },
      color: "yellow",
      pin: "red",
      rotate: 1.2,
    },
    {
      kind: "call",
      label: "Call us on",
      title: "Call us",
      lines: ["+91 7290002168", "+91 9811965550"],
      link: { label: "Call now →", href: "tel:+917290002168", external: false },
      color: "pink",
      pin: "navy",
      rotate: -0.9,
    },
    {
      kind: "email",
      label: "Mail us on",
      title: "Write to us",
      lines: ["ritz@creativethinksmedia.com"],
      link: { label: "Send an email →", href: "mailto:ritz@creativethinksmedia.com", external: false },
      color: "green",
      pin: "green",
      rotate: 0.7,
    },
  ] satisfies {
    kind: "visit" | "call" | "email";
    label: string;
    title: string;
    lines: string[];
    link: { label: string; href: string; external: boolean };
    color: PaperColor;
    pin: PinColor;
    rotate: number;
  }[],
} as const;

/** 04 · Find us: directions, the socials and a paper map of Sector 142. */
export const findUs = {
  eyebrow: "Find us",
  headline: { before: "Corporate Park, ", highlight: "Sector 142", after: ", Noida." },
  intro: "Ten minutes from the Noida Expressway. Ask for the seventh floor at Tower A2 and follow the smell of coffee.",
  online: "Find us online",
  /** The footer's socials, at their Figma pill widths. */
  social: footerContent.social.map((item, index) => ({ label: item.label, href: item.href, width: [116, 107, 99, 107, 132][index] })),
  map: {
    name: "Creative Thinks Media",
    floor: "Tower A2 · 7th floor",
    action: { label: "Open in Google Maps", href: MAP_URL },
    /** The live Google map (satellite, centred on the studio), shown as the paper map's face. */
    embed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1039.7665961451185!2d77.41151651171708!3d28.503141508443434!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce45f27594419%3A0x77b8ce8d435dfbd1!2sCreative%20Thinks%20Media!5e1!3m2!1sen!2sin!4v1797846840738!5m2!1sen!2sin",
    arrived: ["You've arrived!", "Tower A2 · 7th floor"],
  },
} as const;
