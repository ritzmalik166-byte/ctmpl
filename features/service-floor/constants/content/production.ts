import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/production/hero-scene.webp";
import { headline } from "../paper";
import type { HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/** Floor 03 · Production (Figma "Service · Production · Desktop", 314:707). */

export const productionMetadata: Metadata = {
  title: "Ad Film Production House in Noida, Delhi | Creative Thinks Media",
  description:
    "Ad films, TV commercials and corporate videos from script to screen: script writing, concept, filming, editing and celebrity endorsement by Creative Thinks Media.",
};

export const productionHero: HeroProps = {
  floor: "production",
  headline: headline("[Ad film] production house in Noida, Delhi."),
  intro:
    "In times of social media and creative uproar, your product needs an imaginative production company behind it. Our team of innovative film makers takes your idea from concept to screen.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the third floor: a floor sign reading “Floor 03: ad films, TV commercials, corporate videos” beside an open lift where a cameraman films among lights, a director’s chair and film reels.",
    x: 648.5,
    width: 590,
    height: 520,
  },
  caption: { text: "Floor 03 · Now shooting", width: 230 },
};

export const productionIntro: IntroProps = {
  eyebrow: "Commercial ad agency in Delhi",
  headline: headline("From [script to screen], under one roof."),
  paragraphs: [
    "We provide a wide range of film and video production support for films and corporate videos, from conceptualising your idea to bringing it to life.",
    "As a television commercial production company in India, we handle script writing, concept development, filming and editing, so your ad film advertises your brand effectively.",
  ],
  tags: [
    { label: "Script writing", width: 153 },
    { label: "Concept", width: 97 },
    { label: "Filming", width: 97 },
    { label: "Editing", width: 97 },
    { label: "Celebrity endorsement", width: 210 },
    { label: "Corporate videos", width: 170 },
  ],
  height: 546,
};

export const productionOffer: OfferProps = {
  headline: headline("Three kinds of [ad films] we make."),
  lead: "All of these can include celebrity endorsement, so your audience gets a feeling of trust.",
  items: [
    {
      title: "Institutional ads",
      text: "Also known as brand positioning ads. They register a brand deeply in the minds of the audience by promoting the business itself rather than a product or service.",
    },
    {
      title: "Educational ads",
      text: "Films that inform, persuade or update your audience about something they need to know, from a new product to a public message.",
    },
    {
      title: "Call to action ads",
      text: "Sales driven films designed to provoke an immediate need to act within the target audience.",
    },
  ],
  height: 628,
};

export const productionReasons: ReasonsProps = {
  eyebrow: "What goes into every frame",
  headline: headline("Every ad film is a [team sport]."),
  lead: "A well produced advertisement brings several kinds of talent together, and we have them all in house or on call.",
  columns: 4,
  items: [
    { title: "Script writers", text: "Who chart the magic on paper before a single frame is shot." },
    { title: "Great actors", text: "Who breathe life into the script." },
    { title: "Musicians", text: "Who compose background scores that lift the viewing experience." },
    { title: "Editors", text: "Who blend every element together into the final film." },
  ],
  height: 592,
};
