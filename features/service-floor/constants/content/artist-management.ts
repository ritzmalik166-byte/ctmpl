import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/artist-management/hero-scene.webp";
import { headline } from "../paper";
import type { HeroProps, IntroProps, OfferProps } from "../../types";

/** Floor 05 · Artist management (Figma "Service · Artist management · Desktop", 314:1540). */

export const artistManagementMetadata: Metadata = {
  title: "Artist Management Company in Delhi, India | Creative Thinks Media",
  description:
    "Venue programming, promo and PR, and brand endorsements: Creative Thinks Media is the bridge between artists and the corporations that need them.",
};

export const artistManagementHero: HeroProps = {
  floor: "artist-management",
  headline: headline("[Artist] management company in Delhi, India."),
  headlineSize: "md",
  intro:
    "We are the bridge between artists and the corporations that need their endorsements, building strong professional relationships that work for both sides.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM reception: a woman holding a book, the receptionist on the phone at the “Welcome to Creative Thinks Media” desk and a smiling colleague leaning on it.",
    x: 648.5,
    width: 620,
    height: 500,
  },
  caption: { text: "Floor 05 · Talent desk", width: 220 },
};

export const artistManagementIntro: IntroProps = {
  eyebrow: "Artist management",
  headline: headline("Artists should only have to think about [their art]."),
  paragraphs: [
    "As a full service advertising agency and event management company, we know how critical and hectic managing event schedules can be when it is done on a personal level.",
    "We empathise with artists and firmly believe all an artist should take care of is their artistic skill. That belief made us the bridge between artists and the corporations that want them.",
  ],
  height: 432,
};

export const artistManagementOffer: OfferProps = {
  headline: headline("What we handle for [artists and brands]."),
  items: [
    {
      title: "Venue programming",
      text: "Perhaps the most crucial element of any event. We match the artist, the venue and the audience, and plan the schedule around them.",
    },
    {
      title: "Promo and PR",
      text: "Promotion is more than getting national dailies and a few news channels to publish a story. We plan PR that builds reach and reputation.",
    },
    {
      title: "Brand endorsements",
      text: "We connect artists with corporations seeking endorsements and manage the relationship so it works for both sides.",
    },
  ],
  height: 550,
};
