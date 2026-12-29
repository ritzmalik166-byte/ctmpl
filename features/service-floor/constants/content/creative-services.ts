import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import heroScene from "@/public/images/website/services/creative-agency/designer/poster.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/** Floor 07 · Creative services (Figma "Service · Creative agency · Desktop", 314:2206). */

export const creativeAgencyMetadata: Metadata = pageMetadata({
  path: "/services/creative-services",
  title: "Best Real Estate Creative Agency in Delhi NCR | Creative Thinks Media",
  description:
    "Creative Thinks Media is a real estate creative agency in Delhi NCR offering branding, advertising, digital marketing and creative services in Delhi, Noida & Greater Noida.",
  keywords: [
    "real estate creative agency",
    "best real estate creative agency in Delhi NCR",
    "creative agency in Delhi NCR",
    "creative agency in Noida",
    "creative agency in Greater Noida",
    "real estate branding",
    "real estate advertising",
    "digital marketing",
    "creative services in Delhi",
  ],
});

export const creativeAgencyHero: HeroProps = {
  floor: "creative-services",
  headline: headline("Creative and [branding] agency in Delhi NCR."),
  intro:
    "A strong idea only goes as far as the creative behind it. We help businesses build identities, campaigns and visual stories that hold attention in a crowded market.",
  scene: {
    image: heroScene,
    alt: "Paper-craft designer at his desk building a coffee brand live: he sketches logo ideas in a thought cloud, draws the logo with the pen tool in Adobe Illustrator, grades and letters a campaign poster in Photoshop, writes brochure copy in InDesign and designs the packaging in Figma, where the client approves it, while bubbles pop up for logo design, brand identity, campaign creative, print, copywriting and packaging.",
    x: 618.5,
    width: 640,
    height: 512,
  },
  caption: { text: "Floor 07 · The design studio", width: 250 },
};

export const creativeAgencyIntro: IntroProps = {
  eyebrow: "Creative agency services in Noida, Delhi",
  headline: headline("[Best or nothing]. That is the line we work by."),
  paragraphs: [
    "Creative Thinks Media offers five core creative services from Noida and Delhi: brand identity and logo design, graphic design and print creative, packaging design, campaign concept and creative direction, and copywriting.",
    "Good creative rarely happens by accident. Every design decision starts with strategy, not decoration. We first understand what a brand needs to say, and to whom, before a single concept is developed.",
  ],
  tags: [
    { label: "Logo design", width: 129 },
    { label: "Brand identity", width: 153 },
    { label: "Packaging", width: 113 },
    { label: "Campaign creative", width: 178 },
    { label: "Copywriting", width: 129 },
    { label: "Real estate brands", width: 186 },
  ],
  height: 602,
};

export const creativeAgencyOffer: OfferProps = {
  headline: headline("[Five core] creative services."),
  markers: "numbers",
  items: [
    {
      title: "Brand identity & logo design",
      text: "A logo is not a brand identity. The rest of the system is colour, typography, tone and imagery, built on where your business actually sits.",
    },
    {
      title: "Graphic design & print creative",
      text: "Brochures, social creatives and print campaigns, designed to do their real job: stop someone and get the message across.",
    },
    {
      title: "Packaging design",
      text: "Most purchase decisions happen on a shelf or in an unboxing video. Packs that stand out, survive shipping and say what is inside.",
    },
    {
      title: "Campaign concept & creative direction",
      text: "A tagline is not a campaign. We build ideas that hold together across every format, instead of stretching one to fit the rest.",
    },
    {
      title: "Copywriting",
      text: "Design earns attention and words close the deal. Headlines, brochures, websites and campaigns written for your brand alone.",
    },
  ],
  height: 832,
};

export const creativeAgencyReasons: ReasonsProps = {
  eyebrow: "Perks of choosing us",
  headline: headline("Why brands choose our [creative team]."),
  columns: 4,
  items: [
    {
      title: "Strategy-led creative",
      text: "Every design decision is grounded in your brand’s real positioning, not trend chasing.",
    },
    {
      title: "Full-service execution",
      text: "Branding, campaign creative and copywriting under one roof, with production and print support.",
    },
    {
      title: "18+ years of experience",
      text: "Creative shaped by real client work across a wide range of industries since 2008.",
    },
    {
      title: "Consistency everywhere",
      text: "From a logo to a full print campaign, the same identity carries through every format.",
    },
  ],
  height: 554,
};

export const creativeAgencyFaq: FaqProps = {
  headline: headline("Questions we hear at [reception]."),
  intro: "Still curious? Call us or drop a line and we will answer within a working day.",
  items: [
    {
      question: "What does a creative agency do?",
      answer:
        "It turns a brand’s positioning into an identity, campaigns and visual stories that hold attention, from the logo and packaging to campaign creative and copy.",
    },
    {
      question: "What services does a creative agency provide?",
      answer:
        "At Creative Thinks Media: brand identity and logo design, graphic design and print creative, packaging design, campaign concept and creative direction, and copywriting.",
    },
    {
      question: "Do you provide creative services for real estate companies?",
      answer:
        "Yes. Real estate brands are a big part of our work, from project branding to high impact campaign creative.",
    },
    {
      question: "Do you provide creative services in Delhi and Noida?",
      answer: "Yes. We work out of Noida and serve brands across Delhi, Noida and Greater Noida.",
    },
    {
      question: "How do we start a creative project with you?",
      answer:
        "Share your brief on a call, by email or on WhatsApp. We come back with questions, a scope and a timeline, and begin with a discovery session before any design work starts.",
    },
  ],
  height: 588,
};
