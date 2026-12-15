import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/production/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 09 · 3D rendering (/services/3d-rendering-services).
 * Placeholder copy until the final content arrives; the hero borrows the film-set scene.
 */

export const renderingMetadata: Metadata = {
  title: "3D Rendering Services in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "Photorealistic 3D renders, walkthroughs and product visuals for real estate, interiors and brands, created by the Creative Thinks Media studio in Noida.",
};

export const renderingHero: HeroProps = {
  floor: "3d-rendering-services",
  headline: headline("[3D rendering] services in Noida, Delhi NCR."),
  headlineSize: "md",
  intro:
    "Show it before it is built. Our 3D artists turn plans, sketches and product files into lifelike images and walkthroughs that help people picture the finished thing.",
  scene: {
    image: heroScene,
    alt: "Paper-cut studio set: a camera on its tripod with spinning reels, a spotlight sweeping the set and a monitor cutting between scenes.",
    x: 648.5,
    width: 590,
    height: 520,
  },
  caption: { text: "Floor 09 · The render room", width: 240 },
};

export const renderingIntro: IntroProps = {
  eyebrow: "3D rendering company in Delhi NCR",
  headline: headline("See it [before it exists]."),
  paragraphs: [
    "Buyers find it hard to imagine a flat on a floor plan or a product from a sketch. A good render answers their questions at a glance and makes the decision easier.",
    "We model, light and render exteriors, interiors and products with realistic materials, then turn them into stills, 360° views and animated walkthroughs for brochures, hoardings and websites.",
  ],
  tags: [
    { label: "Exteriors", width: 100 },
    { label: "Interiors", width: 98 },
    { label: "Walkthroughs", width: 132 },
    { label: "Products", width: 96 },
    { label: "360° views", width: 112 },
    { label: "Floor plans", width: 116 },
  ],
  height: 603,
};

export const renderingOffer: OfferProps = {
  headline: headline("Every angle, [every detail]."),
  markers: "numbers",
  items: [
    { title: "Exterior renders", text: "Lifelike views of towers, villas and commercial projects in real light." },
    { title: "Interior renders", text: "Furnished rooms with true-to-life materials, textures and lighting." },
    { title: "3D walkthroughs", text: "Animated tours that let buyers move through a project before it is built." },
    { title: "Product visualisation", text: "Clean, detailed product renders for ads, packaging and online stores." },
    { title: "3D floor plans", text: "Easy-to-read floor plans that show layout, furniture and scale." },
    { title: "360° virtual tours", text: "Interactive views for websites and sales offices, on any screen." },
  ],
  height: 782,
};

export const renderingReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Renders that [help sell]."),
  columns: 4,
  items: [
    { title: "Photoreal", text: "Accurate light, shadows and materials that look like photographs." },
    { title: "Quick turnaround", text: "First drafts in days, with clear rounds of revisions." },
    { title: "Real estate know-how", text: "Years of brochures, hoardings and launches for developers." },
    { title: "Ready to use", text: "Files sized for print, hoardings, websites and social media." },
  ],
  height: 551,
};

export const renderingFaq: FaqProps = {
  headline: headline("Questions about [3D rendering]."),
  intro: "Have plans or sketches ready? Send them over and we will share a timeline and quote.",
  items: [
    {
      question: "What do you need to start a render?",
      answer: "Architectural drawings, elevations or product files, plus reference images for materials and mood. A rough sketch works for early concepts.",
    },
    {
      question: "How long does a 3D render take?",
      answer: "A single still usually takes a few days; walkthroughs and larger projects take longer. We confirm the timeline before we begin.",
    },
    {
      question: "How many revisions are included?",
      answer: "Each project includes agreed rounds of revisions on camera angles, materials and lighting before the final render.",
    },
    {
      question: "Can renders be used in print and on hoardings?",
      answer: "Yes. We deliver high-resolution files suitable for brochures, newspaper ads and large outdoor formats.",
    },
  ],
};
