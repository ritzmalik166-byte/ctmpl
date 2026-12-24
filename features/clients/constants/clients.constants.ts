import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";

/** Clients (Figma "Clients · Desktop", 316:747): reception, the visitor register and kind words. */

export const clientsMetadata: Metadata = pageMetadata({
  path: "/clients",
  title: "Our Clients & Work Portfolio - Creative Thinks Media",
  description:
    "Our clients are the life-source of our business. We believe that integrity in client dealings is an undisputable prerequisite for a successful - CTM",
  keywords: [
    "Creative Thinks Media clients",
    "our clients",
    "client work portfolio",
    "advertising agency clients",
    "CTM clients",
  ],
});

/** 01 · Hero: the copy on the left; on the right, the property presentation (Hero.Presentation). */
export const clientsHero = {
  crumb: "Clients",
  eyebrow: "Our clients",
  headline: { before: "Every brand that has ", highlight: "signed in", after: " at reception." },
  intro:
    "Real estate developers, FMCG makers, manufacturers, banks and government departments. 200+ brands have trusted us with their message since 2008.",
  actions: [
    { label: "Become a client", href: "/contact-us" },
    { label: "See our work", href: "/portfolio" },
  ],
  alt: "Paper-craft illustration: a CTM team member in a maroon blazer presents a glass table of eight model buildings, each carrying the logo of one of our premium clients, to a client in a navy blazer who stands thinking, hand on his chin.",
  /** Under the card of the building being talked about. */
  cardLabel: "Premium client",
} as const;

/**
 * The eight model buildings on the hero's table, each one a premium client: by
 * their place in `clientCases` (features/home/constants/creativePlayground.constants.ts).
 * Buildings are numbered back row left to right (0-3), then front row (4-7).
 */
export const presentationBuildings: number[] = [
  3, // Sanskar Realty, back left
  6, // Lumora
  2, // Onyx by Splendor
  0, // Eldeco, at the back
  1, // VedVan, front left
  7, // Sikka
  4, // Exotica
  5, // GHD Infra, front right
];

/**
 * The hero's conversation, in turns. `show`: the building(s) the line is about
 * (by building number), or "all" for the welcome and the close.
 */
export type PresentationTurn = { who: "us" | "client"; text: string; show?: number[] | "all" };
export const presentationTalk: PresentationTurn[] = [
  { who: "us", text: "Welcome to CTM! Every building on this table is one of our premium clients.", show: "all" },
  { who: "client", text: "Hmm… impressive. Who's this one in front?" },
  { who: "us", text: "VedVan. We built their \u201cElemental Living\u201d brand and their website.", show: [4] },
  { who: "client", text: "Nice. And the one next to it?" },
  { who: "us", text: "Sikka. A creative identity that looks the same everywhere.", show: [5] },
  { who: "client", text: "What about the tall one at the back?" },
  { who: "us", text: "Eldeco. We run their digital marketing, from search to social.", show: [3] },
  { who: "client", text: "Do you make websites too?" },
  { who: "us", text: "Plenty. Sanskar Realty got new creatives and a new website.", show: [0] },
  { who: "client", text: "Hmm… and these two on the right?" },
  { who: "us", text: "Exotica, \u201cCreating Space for Life\u201d: creatives and digital marketing.", show: [6] },
  { who: "client", text: "Go on, I'm listening." },
  { who: "us", text: "GHD Infra. We built their brand presence, online and off.", show: [7] },
  { who: "client", text: "That one at the back looks rather premium." },
  { who: "us", text: "Lumora Estates. Brand creatives and a website to match.", show: [1] },
  { who: "client", text: "And the last one?" },
  { who: "us", text: "Onyx by Splendor. Creative and digital, so it stands out.", show: [2] },
  { who: "client", text: "Hmm… I think my brand belongs on this table." },
  { who: "us", text: "Then let's build yours next. There's always room for one more.", show: "all" },
];

/** 03 · Visitor register. */
export const visitorRegister = {
  eyebrow: "The visitor register",
  headline: { before: "A few names from the ", highlight: "register", after: "." },
  intro: "Some of the brands we have planned, written, designed, produced and placed for, across print, radio, film, events and digital.",
  /** The sectors, on paper tags (their paper and tilt; each sizes to its label with even padding). */
  sectors: [
    { label: "Real estate", color: "card", rotate: 1.5 },
    { label: "FMCG", color: "yellow", rotate: -1 },
    { label: "Manufacturing", color: "pink", rotate: 0.5 },
    { label: "Banking & insurance", color: "green", rotate: -1.5 },
    { label: "Government", color: "card", rotate: 1.5 },
    { label: "Retail & lifestyle", color: "yellow", rotate: -1 },
  ] satisfies { label: string; color: PaperColor; rotate: number }[],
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
  intro: "Tell us about your brand and we'll stamp your visitor pass. Someone from the team will call or write within a working day.",
  tint: "blush",
} as const;
