import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/production/hero-scene.webp";
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 09 · 3D rendering (/services/3d-rendering-services).
 * The hero borrows the film-set scene.
 */

export const renderingMetadata: Metadata = {
  title: "3D Rendering Services in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "Photorealistic 3D rendering services in Noida, Delhi NCR: architectural visualisation, exterior and interior renders, 3D floor plans, landscape and township rendering for real estate.",
};

export const renderingHero: HeroProps = {
  floor: "3d-rendering-services",
  headline: headline("[3D rendering services] in Noida, Delhi NCR."),
  headlineSize: "md",
  tagline: "Transform architectural designs into realistic 3D visuals.",
  intro:
    "Creative Thinks Media provides professional 3D rendering services in Noida, Delhi NCR, helping real estate developers, builders, architects and businesses turn architectural concepts into realistic visual experiences. From architectural 3D visualisation and exterior rendering to interior designs, floor plans and township visualisation, we create detailed visuals that bring every project to life.",
  actions: {
    primary: { label: "Start a project", href: links.contact },
    secondary: { label: "View our portfolio", href: links.portfolio },
  },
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
  eyebrow: "3D architectural visualisation",
  headline: headline("See your real estate project [before it is built]."),
  paragraphs: [
    "A well-presented visual can make an architectural concept easier to understand. Our 3D architectural visualisation services transform drawings, floor plans and design concepts into realistic images that showcase how a property will look before construction is complete.",
    "At Creative Thinks Media, we create real estate 3D visualisation solutions for residential, commercial and large-scale development projects. Our services cover building exteriors, interior spaces, landscape designs, floor plans and complete township developments.",
    "Headquartered in Noida, we work with clients across India to create professional 3D visuals for property brochures, project websites, presentations, advertising campaigns and marketing materials.",
    "Whether you are launching a residential project, presenting an architectural design or promoting a new township, our 3D rendering solutions help you communicate your vision with greater clarity.",
  ],
  tags: [
    { label: "3D architectural visualisation" },
    { label: "3D exterior and interior rendering" },
    { label: "Photorealistic 3D rendering" },
    { label: "3D floor plan rendering" },
    { label: "3D landscape and township rendering" },
    { label: "Real estate marketing visualisation" },
  ],
  height: 603,
};

export const renderingOffer: OfferProps = {
  eyebrow: "Our services",
  headline: headline("Every angle. Every detail. [Every possibility.]"),
  markers: "numbers",
  items: [
    {
      title: "3D architectural visualisation",
      text: "Turn architectural drawings and concepts into detailed three-dimensional visuals. We help architects, builders and developers present building designs, structural details, materials and surroundings before construction begins, from residential buildings and luxury villas to commercial developments.",
    },
    {
      title: "3D exterior rendering",
      text: "Showcase the complete appearance of your property with realistic exterior renders of residential towers, villas and commercial buildings, highlighting architectural features, materials, lighting, landscaping and surroundings in professional, marketing-ready images.",
    },
    {
      title: "3D interior rendering",
      text: "Bring interior concepts to life with realistic visuals of furniture, lighting, textures, colours, materials and layouts. From living rooms and bedrooms to kitchens, offices and luxury interiors, clients understand the design and atmosphere of a space before it is developed.",
    },
    {
      title: "3D floor plan rendering",
      text: "Make property layouts easier to understand. We convert traditional floor plans into visual layouts that show room arrangements, furniture placement, dimensions and the use of space, ready for brochures, sales presentations, project websites and marketing campaigns.",
    },
    {
      title: "3D landscape rendering",
      text: "Show the outdoor environment and green spaces of your development. We visualise gardens, pathways, parks, outdoor seating, swimming pools, recreational areas and landscaped surroundings of residential and commercial projects.",
    },
    {
      title: "3D township rendering",
      text: "Present large-scale developments with comprehensive township visualisation: residential townships, integrated developments and planned communities with their buildings, internal roads, green spaces, amenities and surrounding infrastructure.",
    },
  ],
  height: 782,
};

export const renderingReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Photorealistic 3D rendering that [brings designs to life]."),
  items: [
    {
      title: "Realistic visual quality",
      text: "We focus on lighting, textures, materials, shadows and architectural details to create photorealistic 3D rendering outputs.",
    },
    {
      title: "Real estate visualisation expertise",
      text: "We understand the visual requirements of residential, commercial and large-scale property developments.",
    },
    {
      title: "Complete rendering solutions",
      text: "From architectural visualisation and floor plans to exterior, interior, landscape and township renders, we provide multiple solutions under one roof.",
    },
    {
      title: "Marketing-ready visuals",
      text: "Our 3D visuals can be used in property brochures, hoardings, websites, presentations and digital advertising campaigns.",
    },
    {
      title: "Noida-based creative team",
      text: "Our head office is in Noida, and we work with clients across India to support their architectural visualisation and real estate marketing requirements.",
    },
  ],
  height: 551,
};

/** Real estate marketing visualisation (the introduction's layout, a second time). */
export const renderingMarketing: IntroProps = {
  eyebrow: "Real estate marketing",
  headline: headline("Real estate marketing visualisation for [better project presentation]."),
  paragraphs: [
    "Real estate marketing requires visuals that help potential buyers understand a property's design, layout and overall experience. Our real estate marketing visualisation solutions help developers present their projects through engaging and informative 3D content.",
    "From photorealistic exterior and interior images to floor plans, landscape visuals and township renders, we create assets that support property promotion across different platforms.",
    "With the right visual presentation, your project can communicate its features and design more effectively to prospective buyers. These visuals can be used for:",
  ],
  tags: [
    { label: "Real estate project brochures" },
    { label: "Property websites and landing pages" },
    { label: "Digital advertising campaigns" },
    { label: "Social media marketing" },
    { label: "Sales and investor presentations" },
    { label: "Project launch communication" },
  ],
};

export const renderingFaq: FaqProps = {
  headline: headline("Frequently asked questions about [3D rendering services]."),
  items: [
    {
      question: "What are 3D rendering services?",
      answer:
        "3D rendering services involve creating realistic digital images of buildings, interiors, landscapes and architectural designs using specialised 3D modelling and visualisation techniques. These visuals help businesses present concepts before they are physically developed.",
    },
    {
      question: "What types of 3D rendering services do you provide?",
      answer:
        "We provide 3D architectural visualisation, exterior rendering, interior rendering, floor plan rendering, landscape rendering, township rendering and real estate marketing visualisation.",
    },
    {
      question: "What is photorealistic 3D rendering?",
      answer:
        "Photorealistic 3D rendering is the process of creating digital images that closely resemble real photographs. It uses realistic lighting, materials, textures, shadows and detailed modelling to present architectural designs and spaces.",
    },
    {
      question: "Can 3D rendering be used for real estate marketing?",
      answer:
        "Yes. Real estate 3D visualisation is widely used in brochures, websites, presentations, digital advertising and property launch campaigns. It helps potential buyers understand a project's design, layout and features before construction is complete.",
    },
    {
      question: "What information is required to start a 3D rendering project?",
      answer:
        "You can share architectural drawings, floor plans, elevations, reference images, material specifications and project details. Our team will review your requirements and guide you through the next steps.",
    },
    {
      question: "How long does it take to complete a 3D rendering project?",
      answer:
        "The timeline depends on the project size, complexity, number of views and required deliverables. A single exterior or interior render may take less time than a complete township visualisation project. We confirm the estimated timeline after reviewing your brief.",
    },
    {
      question: "Do you provide 3D rendering services across India?",
      answer:
        "Yes. Creative Thinks Media is headquartered in Noida and works with businesses and real estate clients across India. You can contact our team to discuss your project requirements.",
    },
  ],
};

export const renderingCta: FinalCtaProps = {
  headline: headline("Bring your architectural vision to life with [3D rendering]."),
  intro: [
    "Make your next project easier to visualise, present and promote with professional 3D rendering services from Creative Thinks Media. Whether you need architectural visualisation, photorealistic exterior and interior renders, floor plans, landscape designs or township rendering, our team is ready to discuss your requirements.",
    "Looking for a reliable 3D rendering company in India? Let's bring your ideas to life.",
  ],
  action: { label: "Discuss your project", href: links.contact },
  secondaryAction: { label: "Contact our team", href: links.contactPage },
};
