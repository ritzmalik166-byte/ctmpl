import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

/** Portfolio: the awards cabinet, then the work filed drawer by drawer (work.constants.ts). */

export const portfolioMetadata: Metadata = pageMetadata({
  path: "/portfolio",
  title: "View Our Work Portfolio For Newspaper, Radio, SEO - CTM",
  description:
    "View Our Work Portfolio - We apply equal amounts of technical skill and creative talent to every web design, print or branding project - CTM",
  keywords: [
    "advertising work portfolio",
    "newspaper ad portfolio",
    "radio ad portfolio",
    "SEO portfolio",
    "web design portfolio",
    "print design portfolio",
    "branding projects",
    "Creative Thinks Media portfolio",
  ],
});

export const portfolioHero = {
  crumb: "Portfolio",
  eyebrow: "Our portfolio",
  headline: { before: "Our work, filed ", highlight: "drawer by drawer", after: "." },
  intro: "Social media, hoardings, newspaper ads, radio spots, brochures, logos, websites and films we have made for brands across India. Pull out a drawer and see the work.",
  actions: [
    { label: "Start a project", href: "/contact-us" },
    { label: "See the work", href: "#work" },
  ],
  alt: "Paper-craft illustration: a CTM team member in a navy blazer, ID card on his lanyard, shows a client in glasses round our lit awards cabinet, its shelves holding our awards and press features.",
} as const;

/**
 * The awards on the hero cabinet's shelves, by their place in `awards`
 * (features/home/constants/awards.constants.ts): which shelf (0 = top), across
 * it from 0 to 1, and how tall they stand (in the creative's px; the shelves
 * are about 120 tall). Cut-outs: public/images/website/portfolio/cabinet/awards
 * (scripts/portfolio/awards.py).
 */
export const cabinetShelves: { award: number; shelf: number; at: number; height: number }[] = [
  { award: 1, shelf: 0, at: 0.18, height: 92 },
  { award: 2, shelf: 0, at: 0.5, height: 74 },
  { award: 7, shelf: 0, at: 0.82, height: 98 },
  { award: 0, shelf: 1, at: 0.18, height: 98 },
  { award: 3, shelf: 1, at: 0.5, height: 108 },
  { award: 4, shelf: 1, at: 0.82, height: 82 },
  { award: 8, shelf: 2, at: 0.18, height: 84 },
  { award: 10, shelf: 2, at: 0.5, height: 108 },
  { award: 5, shelf: 2, at: 0.82, height: 72 },
  { award: 9, shelf: 3, at: 0.3, height: 104 },
  { award: 6, shelf: 3, at: 0.7, height: 96 },
];

/**
 * The hero's conversation, in turns: our man showing the client round the
 * cabinet. `show` lights awards (by their place in `awards`) while the line is
 * said; "all" sweeps the shelves.
 */
export type CabinetTurn = { who: "us" | "client"; text: string; show?: number[] | "all" };
export const cabinetTalk: CabinetTurn[] = [
  { who: "us", text: "Welcome to CTM! Before we get to your brief, have a look at our cabinet.", show: "all" },
  { who: "client", text: "That's quite a shelf. Which one are you proudest of?" },
  { who: "us", text: "This one: ET Young Industry Leaders 2025, for integrated advertising.", show: [2] },
  { who: "client", text: "And the glass trophy just below it?" },
  { who: "us", text: "AdAura's Generative AI Campaign of the Year. We were early with AI.", show: [3] },
  { who: "client", text: "So it's not only print and radio for you?" },
  { who: "us", text: "Print, radio, digital and film. Red FM honoured our retail work too.", show: [10] },
  { who: "client", text: "And you've made the papers as well, I see." },
  { who: "us", text: "Hindustan Times and The Economic Times have both written about us.", show: [4, 5, 9] },
  { who: "client", text: "Impressive. I'd like that kind of work for my brand." },
  { who: "us", text: "Then let's start on yours. Every award here began with a brief.", show: "all" },
];

/** CTA · Meeting room. */
export const portfolioCta = {
  eyebrow: "Next case file",
  headline: { before: "Your campaign could be the ", highlight: "next case file", after: "." },
  tint: "blue",
} as const;
