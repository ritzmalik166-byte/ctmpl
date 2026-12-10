import type { Metadata } from "next";
import type { PageHeroProps } from "@/components/website/shared/PageHero";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import heroScene from "@/public/images/website/clients/hero-scene.webp";

/** Clients (Figma "Clients · Desktop", 316:747): reception, the visitor register and kind words. */

export const clientsMetadata: Metadata = {
  title: "Our Clients | 200+ Brands Since 2008 | Creative Thinks Media",
  description:
    "Real estate developers, FMCG makers, manufacturers, banks and government departments: 200+ brands have trusted Creative Thinks Media with their message since 2008.",
};

export const clientsHero: PageHeroProps = {
  crumb: "Clients",
  eyebrow: "Our clients",
  headline: { before: "Every brand that has ", highlight: "signed in", after: " at reception." },
  headlineSize: [58, 61],
  intro:
    "Real estate developers, FMCG makers, manufacturers, banks and government departments. 200+ brands have trusted us with their message since 2008.",
  actions: [
    { label: "Become a client", href: "/contact-us", width: 185 },
    { label: "See our work", href: "/portfolio", width: 159.2 },
  ],
  tint: "reception",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM reception: a receptionist on the phone behind the Welcome to Creative Thinks Media desk, with a woman holding the visitor register and a man in a rust blazer.",
    x: 720,
    y: 140,
    width: 620,
    height: 480,
  },
  caption: { text: "Reception · Visitor register", width: 260 },
};

/** 03 · Visitor register. */
export const visitorRegister = {
  eyebrow: "The visitor register",
  headline: { before: "A few names from the ", highlight: "register", after: "." },
  intro: "Some of the brands we have planned, written, designed, produced and placed for, across print, radio, film, events and digital.",
  /** The sectors, on paper tags (their Figma width, paper and tilt). */
  sectors: [
    { label: "Real estate", width: 129, color: "card", rotate: 1.5 },
    { label: "FMCG", width: 72, color: "yellow", rotate: -1 },
    { label: "Manufacturing", width: 145, color: "pink", rotate: 0.5 },
    { label: "Banking & insurance", width: 194, color: "green", rotate: -1.5 },
    { label: "Government", width: 121, color: "card", rotate: 1.5 },
    { label: "Retail & lifestyle", width: 186, color: "yellow", rotate: -1 },
  ] satisfies { label: string; width: number; color: PaperColor; rotate: number }[],
  /** Signed into the register, in order (the book's two pages take 14 each). */
  visitors: [
    "Godrej Properties",
    "Eldeco Group",
    "Mahagun India",
    "Jaypee Group",
    "Exotica Housing",
    "Escorts Tractor",
    "Bullmen Realty",
    "Madhusudan Ghee",
    "ICICI",
    "Raymond Group",
    "Kotak Life Insurance",
    "Greenply",
    "Govt. of Uttarakhand",
    "LandCraft",
    "Ashtech",
    "ACE",
    "Golden I",
    "DN Homes",
    "Devika",
    "Samridhi",
    "RG Group",
    "RAMA",
    "Shubh Anandam",
    "GHD Infra",
    "Lumora Estates",
    "Sikka Group",
    "Sanskaar",
    "VedVan",
  ],
  more: "…and 200+\nmore brands",
} as const;

/** 04 · Kind words. */
export const kindWords = {
  eyebrow: "Kind words",
  headline: { before: "What they said ", highlight: "on the way out", after: "." },
  testimonials: [
    {
      quote:
        "The team at Creative Thinks Media literally cannot do any more justice to the name of their company. I have been nothing other than astound with their out of the box ideas and superb creative thinking.",
      name: "Mahagun, India",
      role: "Marketing Head",
      rotate: 1,
    },
    {
      quote:
        "I must admit that CTM and its team of professionals are always on my favourite list. They have always delivered the best services to me even if they had to put in extra efforts.",
      name: "Escorts Tractor",
      role: "Chief Communication Officer",
      rotate: -0.8,
    },
    {
      quote:
        "Thanks to Creative Thinks Media, my advertisements not only ensured my brand’s sustenance but have also got me a great number of quality leads.",
      name: "Madhusudan Ghee",
      role: "Managing Director",
      rotate: 0.6,
    },
  ] satisfies { quote: string; name: string; role: string; rotate: number }[],
  pin: "navy" satisfies PinColor,
} as const;

/** CTA · Meeting room. */
export const clientsCta = {
  eyebrow: "Sign the register",
  headline: { before: "Your brand belongs on ", highlight: "this wall", after: "." },
  tint: "blush",
} as const;
