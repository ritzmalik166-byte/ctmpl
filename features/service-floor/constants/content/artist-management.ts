import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/artist-management/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps } from "../../types";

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
    alt: "Paper-cut pop-up theatre: red curtains part on a vintage microphone under two spotlights, a gold star rises behind it, three brand tags tied to the star by dotted strings get a DEAL! stamp, a talent agreement signs and seals itself and a backstage pass swings on its lanyard.",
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

/** FAQ. */
export const artistManagementFaq: FaqProps = {
  headline: headline("Questions from the [talent desk]."),
  intro: "Looking for an artist or want to be represented? Write to us and the talent desk will reply within a working day.",
  items: [
    {
      question: "What does artist management involve?",
      answer:
        "Finding the right opportunities for an artist, managing bookings and schedules, negotiating contracts and fees, and looking after the artist's image and promotion.",
    },
    {
      question: "Can you book an artist for our event or brand campaign?",
      answer:
        "Yes. Tell us the date, city, audience and budget and we will suggest artists who fit, then handle the booking, contract and coordination on the day.",
    },
    {
      question: "Do you represent new artists?",
      answer:
        "We are always looking for talent. Send us your profile, work samples and social links, and we will get in touch if there is a fit.",
    },
    {
      question: "Who handles the contract and payments?",
      answer:
        "We draft and negotiate the contract with both sides, so fees, timings, travel and deliverables are agreed in writing before the event.",
    },
    {
      question: "Can you manage an artist's social media and PR?",
      answer:
        "Yes. Our digital and creative floors can run an artist's social media, shoots and press, alongside bookings.",
    },
  ],
};
