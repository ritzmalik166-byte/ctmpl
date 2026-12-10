import type { Metadata } from "next";
import type { PageHeroProps } from "@/components/website/shared/PageHero";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import { footerContent } from "@/config/footer";
import heroScene from "@/public/images/website/contact/hero-scene.webp";

/** Contact us (Figma "Contact · Desktop", 316:2046): the front desk, three ways in, the meeting room and the map. */

export const contactMetadata: Metadata = {
  title: "Contact Us | Creative Thinks Media, Sector 142, Noida",
  description:
    "Visit, call or write to Creative Thinks Media at 7th Floor, Tower A2, Corporate Park, Sector 142, Noida. Book the meeting room and the team will get back within a working day.",
};

const MAP_QUERY = encodeURIComponent("Creative Thinks Media, Tower A2, Corporate Park, Sector 142, Noida");
export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;

export const contactHero: PageHeroProps = {
  crumb: "Contact us",
  eyebrow: "Get in touch",
  headline: { before: "", highlight: "Get in touch", after: " with Creative Thinks Media." },
  headlineSize: [60, 64],
  intro:
    "With years of experience in building marketing and advertising strategies, we can help your brand grow in the right direction, and build the bridge between your products or services and the people who need them.",
  actions: [
    { label: "Book the meeting room", href: "#start-a-conversation", width: 236.6 },
    { label: "Call us", href: "tel:+917290002168", width: 150 },
  ],
  tint: "blue",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM front desk: the receptionist on the phone at the Creative Thinks Media counter, with a visitor waiting.",
    x: 720,
    y: 140,
    width: 620,
    height: 480,
  },
  caption: { text: "Reception · Front desk", width: 230 },
};

/** 02 · Contact info: a pinned card per way in. */
export const contactInfo = {
  eyebrow: "Contact info",
  headline: { before: "Three ways to ", highlight: "reach the studio", after: "." },
  cards: [
    {
      label: "Address",
      title: "Visit us",
      lines: ["7th Floor, Tower A2, Corporate Park, Sector 142, Noida, Uttar Pradesh, India."],
      link: { label: "Get directions →", href: MAP_URL, external: true },
      color: "yellow",
      pin: "red",
      rotate: 1.2,
    },
    {
      label: "Call us on",
      title: "Call us",
      lines: ["+91 7290002168", "+91 9811965550"],
      link: { label: "Call now →", href: "tel:+917290002168", external: false },
      color: "pink",
      pin: "navy",
      rotate: -0.9,
    },
    {
      label: "Mail us on",
      title: "Write to us",
      lines: ["ritz@creativethinksmedia.com"],
      link: { label: "Send an email →", href: "mailto:ritz@creativethinksmedia.com", external: false },
      color: "green",
      pin: "green",
      rotate: 0.7,
    },
  ] satisfies {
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
  },
} as const;
