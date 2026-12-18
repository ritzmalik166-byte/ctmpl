import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/celebrity-endorsement/Celebrity endorsement.png";
import { headline } from "../paper";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 05 · Celebrity endorsements (/services/celebrity-endorsements).
 * The hero is the star on set (scenes/Celebrity.Scene): the user's creative, layered and animated.
 */

export const celebrityEndorsementsMetadata: Metadata = {
  title: "Celebrity Endorsement Agency in India | Creative Thinks Media",
  description:
    "Creative Thinks Media is a celebrity endorsement agency in India, helping brands connect with the right celebrities for advertising, promotions and campaigns.",
};

export const celebrityEndorsementsHero: HeroProps = {
  floor: "celebrity-endorsements",
  headline: headline("[Celebrity] endorsement agency in India."),
  intro:
    "The right celebrity can bring attention to your brand and help people connect with what you offer. At Creative Thinks Media, we help businesses find the right personalities for their brand, audience and campaign goals. From celebrity selection and negotiations to advertising shoots and brand promotions, we manage every step to make your campaign come together smoothly.",
  scene: {
    image: heroScene,
    alt: "Paper-craft celebrity in a maroon gown on a shoot, presenting a perfume bottle to camera: she raises her brows, lifts and shows off the bottle as the softbox light narrows onto it and it sparkles, winks at the lens, and a photo flash goes off, while the camera follows her and its screen and field monitor show the live feed.",
    x: 618.5,
    width: 640,
    height: 512,
  },
  caption: { text: "Floor 05 · The star desk", width: 220 },
};

export const celebrityEndorsementsIntro: IntroProps = {
  eyebrow: "Celebrity endorsement agency",
  headline: headline("Give your brand a face [people recognise]."),
  paragraphs: [
    "A celebrity endorsement is more than having a famous face in an advertisement. It is about finding someone whose personality, audience and public image make sense for your brand.",
    "As a celebrity marketing agency, we help businesses explore the right opportunities across Bollywood, television, sports and regional entertainment. Whether you are launching a new product, building brand awareness or planning a large advertising campaign, we help you find the right talent for the job.",
    "From the first discussion to the final campaign, our team takes care of the coordination, communication and creative execution that bring a celebrity partnership to life.",
  ],
  tags: [
    { label: "Bollywood celebrities" },
    { label: "Film & television artists" },
    { label: "Sports personalities" },
    { label: "Regional celebrities" },
    { label: "Brand ambassador management" },
    { label: "Celebrity advertising shoots" },
  ],
  height: 603,
};

export const celebrityEndorsementsOffer: OfferProps = {
  eyebrow: "What we offer",
  headline: headline("From finding the right celebrity to [bringing your campaign to life]."),
  lead: "Every brand has a different story to tell. We help you find the right celebrity and build an endorsement campaign that communicates your message in a way people can relate to.",
  markers: "numbers",
  items: [
    {
      title: "Celebrity selection",
      text: "Finding the right celebrity starts with understanding your brand. We shortlist personalities based on your target audience, industry, campaign objectives and budget.",
    },
    {
      title: "Celebrity negotiation",
      text: "Once the right personality is selected, we coordinate with their management teams to discuss fees, availability, deliverables and campaign requirements.",
    },
    {
      title: "Brand ambassador management",
      text: "Looking for a familiar face to represent your brand over a longer period? We help businesses plan brand ambassador partnerships, manage communication and coordinate endorsement activities.",
    },
    {
      title: "Celebrity advertising campaigns",
      text: "From television commercials and print advertisements to digital videos and social media promotions, we help bring your advertising ideas to life with the right celebrity.",
    },
    {
      title: "Celebrity shoot management",
      text: "A successful shoot needs more than a celebrity and a camera. We coordinate schedules, production requirements, travel arrangements and on-set activities to keep everything organised.",
    },
    {
      title: "Celebrity appearances & promotions",
      text: "Make your brand events more engaging with celebrity appearances. We coordinate celebrity participation for product launches, store openings, corporate events and promotional activities.",
    },
  ],
  height: 782,
};

export const celebrityEndorsementsReasons: ReasonsProps = {
  eyebrow: "Why choose Creative Thinks Media",
  headline: headline("Good celebrity partnerships start with [the right planning]."),
  lead: "Choosing a celebrity is an important brand decision. The personality should connect with your audience, suit your brand image and fit the purpose of your campaign. We focus on getting these details right.",
  columns: 4,
  items: [
    {
      title: "A wide network",
      text: "We work across the entertainment and media ecosystem, helping brands explore opportunities with film stars, television personalities, sports figures and regional celebrities.",
    },
    {
      title: "The right brand fit",
      text: "Popularity alone does not make someone the right choice. We consider your audience, industry, brand identity and campaign objectives before recommending suitable personalities.",
    },
    {
      title: "Campaigns across budgets",
      text: "Every brand has different requirements. We help explore celebrity options according to your campaign scope, expected deliverables and available budget.",
    },
    {
      title: "End-to-end coordination",
      text: "From celebrity selection and contract discussions to creative development, shoot coordination and campaign execution, we help manage the process under one roof.",
    },
  ],
  height: 551,
};

export const celebrityEndorsementsFaq: FaqProps = {
  headline: headline("Questions about [celebrity endorsements]."),
  intro: "Planning a celebrity campaign for your brand? Here are answers to some common questions that can help you get started.",
  items: [
    {
      question: "What does a celebrity endorsement agency do?",
      answer:
        "A celebrity endorsement agency helps brands find suitable celebrities for advertising and promotional campaigns. It manages celebrity selection, negotiations, agreements, shoot coordination and other campaign-related activities.",
    },
    {
      question: "How much does a celebrity endorsement cost in India?",
      answer:
        "The cost depends on the celebrity's popularity, campaign duration, media usage, exclusivity, deliverables and other requirements. We help brands explore suitable options based on their budget.",
    },
    {
      question: "Can you arrange Bollywood celebrity endorsements?",
      answer:
        "Yes. We help brands explore Bollywood celebrity endorsement opportunities based on their campaign objectives, target audience, budget and celebrity availability.",
    },
    {
      question: "Can you help us find a brand ambassador?",
      answer:
        "Yes. We assist businesses in identifying suitable personalities for brand ambassador partnerships and coordinate the related discussions, agreements and promotional activities.",
    },
    {
      question: "Do you manage celebrity advertising shoots?",
      answer:
        "Yes. Our team can coordinate celebrity advertising shoots, including scheduling, production planning, creative requirements and on-set management.",
    },
    {
      question: "Which industries can benefit from celebrity endorsements?",
      answer:
        "Celebrity endorsements can work across industries such as real estate, fashion, lifestyle, FMCG, automobiles, healthcare, education, technology and consumer products. The right approach depends on the brand and its audience.",
    },
  ],
};

export const celebrityEndorsementsCta: FinalCtaProps = {
  headline: headline("Have a brand in mind? Let's find its [perfect face]."),
  intro: [
    "Whether you are planning a celebrity advertisement, looking for a brand ambassador or exploring a celebrity promotion campaign, let's discuss your requirements.",
    "Tell us about your brand, audience and budget. Our team will help you explore the right possibilities.",
  ],
};
