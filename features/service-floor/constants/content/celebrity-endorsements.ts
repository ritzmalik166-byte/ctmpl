import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/artist-management/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 05 · Celebrity endorsements (/services/celebrity-endorsements).
 * Placeholder copy until the final content arrives; the hero borrows the talent-desk scene.
 */

export const celebrityEndorsementsMetadata: Metadata = {
  title: "Celebrity Endorsement Agency in Delhi, India | Creative Thinks Media",
  description:
    "Film stars, sports personalities and popular faces for your brand: celebrity selection, negotiation, contracts and shoots handled by Creative Thinks Media.",
};

export const celebrityEndorsementsHero: HeroProps = {
  floor: "celebrity-endorsements",
  headline: headline("[Celebrity] endorsement agency in Delhi, India."),
  headlineSize: "md",
  intro:
    "A familiar face can make a brand trusted overnight. We find the right celebrity for your audience and budget, and manage everything from the first call to the final shoot.",
  scene: {
    image: heroScene,
    alt: "Paper-cut pop-up theatre: red curtains part on a vintage microphone under two spotlights, a gold star rises behind it, brand tags get a DEAL! stamp and an agreement signs and seals itself.",
    x: 648.5,
    width: 620,
    height: 500,
  },
  caption: { text: "Floor 05 · The star desk", width: 220 },
};

export const celebrityEndorsementsIntro: IntroProps = {
  eyebrow: "Celebrity endorsement agency",
  headline: headline("The right face for [your brand]."),
  paragraphs: [
    "Celebrity endorsements work when the star, the product and the audience fit together. Picking the most famous name is not enough; it has to be the most believable one.",
    "We shortlist celebrities by audience, image and budget, negotiate the deal, draft the agreement and look after the shoot, so your campaign launches on time and without surprises.",
  ],
  tags: [
    { label: "Film stars", width: 108 },
    { label: "Sports stars", width: 122 },
    { label: "TV personalities", width: 158 },
    { label: "Regional icons", width: 146 },
    { label: "Contracts", width: 104 },
    { label: "Shoots", width: 82 },
  ],
  height: 603,
};

export const celebrityEndorsementsOffer: OfferProps = {
  headline: headline("From shortlist to [shoot day]."),
  markers: "numbers",
  items: [
    { title: "Celebrity selection", text: "A shortlist of faces that match your audience, category and brand values." },
    { title: "Negotiation", text: "Fees, usage rights and timelines agreed so the deal works for both sides." },
    { title: "Contracts", text: "Clear agreements covering media, territory, duration and exclusivity." },
    { title: "Shoot management", text: "Scheduling, travel, hospitality and on-set coordination for the celebrity." },
    { title: "Campaign rollout", text: "Print, TV, radio and digital creatives built around the endorsement." },
    { title: "Appearances", text: "Store launches, events and social posts that extend the partnership." },
  ],
  height: 782,
};

export const celebrityEndorsementsReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Deals done [the right way]."),
  columns: 4,
  items: [
    { title: "Wide network", text: "Years of working with artists, managers and agencies across India." },
    { title: "Right fit", text: "Recommendations based on audience data, not just popularity." },
    { title: "Fair budgets", text: "Options for every budget, from national names to regional favourites." },
    { title: "End to end", text: "One team handles the deal, the creative and the campaign." },
  ],
  height: 551,
};

export const celebrityEndorsementsFaq: FaqProps = {
  headline: headline("Questions about [celebrity endorsements]."),
  intro: "Have a face in mind, or need ideas? Tell us your brand and budget and we will share a shortlist.",
  items: [
    {
      question: "How much does a celebrity endorsement cost?",
      answer: "It depends on the celebrity, the media you plan to use, the duration and exclusivity. We share options across budgets before anything is signed.",
    },
    {
      question: "How long does it take to sign a celebrity?",
      answer: "A simple deal can close in two to three weeks; larger campaigns with many media and territories can take longer.",
    },
    {
      question: "Can we use the celebrity on social media too?",
      answer: "Yes, if it is included in the agreement. We list every medium and usage right clearly so there are no surprises later.",
    },
    {
      question: "Do you also make the ads?",
      answer: "Yes. Our creative and production teams can script, shoot and design the whole campaign around the endorsement.",
    },
  ],
};
