import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/production/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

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
    alt: "Paper-cut film set: a cine camera on its tripod with two spinning reels and a blinking REC light, a spotlight sweeping the set, a monitor cutting between a sunrise, a city at night and a boat at sea, a clapperboard snapping the next take, and a shot list pinned under a running film strip.",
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

/** FAQ. */
export const productionFaq: FaqProps = {
  headline: headline("Questions before the [camera rolls]."),
  intro: "Have a film in mind? Tell us about it and the production team will come back with ideas and a plan.",
  items: [
    {
      question: "What kinds of videos do you make?",
      answer:
        "Ad films and TV commercials, corporate and brand films, product videos, social media reels and event coverage, from the script to the final edit.",
    },
    {
      question: "Do you handle the script and the shoot?",
      answer:
        "Yes. We write the concept and script, storyboard it, arrange the crew, cast and locations, shoot, edit, grade and mix, so you have one team from start to finish.",
    },
    {
      question: "How long does a production take?",
      answer:
        "A simple social video can be turned around quickly; a full ad film takes longer for pre-production, the shoot and post. We share a dated plan once the brief is clear.",
    },
    {
      question: "Can you shoot at our office or factory?",
      answer:
        "Yes. We often shoot on location and plan the day around your work, so the shoot causes as little disruption as possible.",
    },
    {
      question: "How much does a video cost?",
      answer:
        "It depends on the length, the number of shoot days, the cast, locations and post-production. After a short call we send a quote with each part listed.",
    },
  ],
};
