import type { Metadata } from "next";
import architectureArt from "@/public/images/website/services/3d-rendering/updates/3d-architechure.png";
import exteriorArt from "@/public/images/website/services/3d-rendering/updates/3d-exterior.png";
import interiorArt from "@/public/images/website/services/3d-rendering/updates/3d-interior.png";
import floorPlanArt from "@/public/images/website/services/3d-rendering/updates/3d-floorplan.png";
import landscapeArt from "@/public/images/website/services/3d-rendering/updates/3d-landscap.png";
import townshipArt from "@/public/images/website/services/3d-rendering/updates/3d-township.png";
import marketingArt from "@/public/images/website/services/3d-rendering/updates/marketing-visuals.png";
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, IntroProps, ReasonsProps } from "../../types";
import type { RenderingHeroProps, RenderingMarketingProps, RenderingServicesProps } from "../../rendering/types";

/**
 * Floor 09 · 3D rendering (/services/3d-rendering-services).
 * Hero and introduction follow the CTM Radio Figma file (frame 3:2).
 */

export const renderingMetadata: Metadata = {
  title: "3D Rendering Services in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "Photorealistic 3D rendering services in Noida, Delhi NCR: architectural visualisation, exterior and interior renders, 3D floor plans, landscape and township rendering for real estate.",
};

export const renderingHero: RenderingHeroProps = {
  floor: "3d-rendering-services",
  headline: headline("[3D rendering services] in Noida, Delhi NCR."),
  intro:
    "Transform architectural designs into realistic 3D visuals. We help developers, builders and architects present every project with clarity, from the first drawing to the launch campaign.",
  actions: {
    primary: { label: "Start a project", href: links.contact },
    secondary: { label: "View our portfolio", href: links.portfolio },
  },
};

export const renderingIntro: IntroProps = {
  eyebrow: "3D architectural visualisation",
  headline: headline("See your real estate project [before it is built]."),
  paragraphs: [
    "A well-presented visual makes an architectural concept easier to understand. Our 3D architectural visualisation services turn drawings, floor plans and design concepts into realistic images that show how a property will look before construction is complete.",
    "Headquartered in Noida, we work with clients across India on residential, commercial and large-scale projects, creating visuals for property brochures, project websites, presentations and advertising campaigns.",
  ],
  tags: [
    { label: "Residential projects" },
    { label: "Commercial spaces" },
    { label: "Luxury villas" },
    { label: "Townships" },
    { label: "Brochures & websites" },
    { label: "Ad campaigns" },
  ],
  height: 590,
};

/** Our services (Figma 3:51). Card copy is fitted to the Figma text boxes; creatives from 3d-rendering/updates. */
export const renderingServices: RenderingServicesProps = {
  eyebrow: "Our services",
  headline: headline("Every angle. Every detail. [Every possibility.]"),
  lead: "Six ways to show a project before it is built, each prepared for the brochure, the website and the launch campaign.",
  items: [
    {
      label: "01 · Architecture",
      title: "3D architectural visualisation",
      text: "Turn architectural drawings and concepts into detailed three-dimensional visuals. We help architects, builders and developers present building designs, structural details, materials and surroundings before construction begins, so every stakeholder sees the same finished project from the very first meeting.",
      idealFor: ["Residential buildings", "Luxury villas", "Commercial developments", "Design approvals"],
      illustration: { image: architectureArt, alt: "Paper-craft model of a modern two-storey villa with a pool, standing on its architectural drawings beside a pencil and set square." },
    },
    {
      label: "02 · Exterior",
      title: "3D exterior rendering",
      text: "Realistic exterior renders that highlight architectural features, materials, lighting, landscaping and surroundings in professional, marketing-ready images.",
      idealFor: ["Residential towers", "Villas", "Commercial buildings"],
      illustration: { image: exteriorArt, alt: "Paper-craft exterior render of a residential tower and a modern villa among low-poly trees at sunset." },
    },
    {
      label: "03 · Interior",
      title: "3D interior rendering",
      text: "Furniture, lighting, textures, colours and layouts shown so clients feel the design and atmosphere of a space before it is developed.",
      idealFor: ["Living rooms", "Bedrooms", "Kitchens", "Offices"],
      illustration: { image: interiorArt, alt: "Paper-craft interior render of a furnished living room." },
    },
    {
      label: "04 · Floor plan",
      title: "3D floor plan rendering",
      text: "Traditional floor plans turned into clear visual layouts that show room arrangements, furniture placement and the use of space.",
      idealFor: ["Brochures", "Sales presentations", "Project websites"],
      illustration: { image: floorPlanArt, alt: "Paper-craft 3D floor plan of a furnished apartment." },
    },
    {
      label: "05 · Landscape",
      title: "3D landscape rendering",
      text: "Gardens, pathways, parks, seating, pools and recreational areas visualised around residential and commercial projects.",
      idealFor: ["Gardens", "Pools", "Parks & play areas"],
      illustration: { image: landscapeArt, alt: "Paper-craft landscape render of a garden with a pool and paths." },
    },
    {
      label: "06 · Township",
      title: "3D township rendering",
      text: "Present large-scale developments with comprehensive township visualisation: buildings, internal roads, green spaces, amenities and the surrounding infrastructure of residential townships, integrated developments and planned communities, all in one clear view.",
      idealFor: ["Residential townships", "Integrated developments", "Planned communities", "Master plans"],
      illustration: { image: townshipArt, alt: "Paper-craft aerial render of a planned township: towers, villas, a lake, a clubhouse with a pool and tree-lined roads." },
    },
  ],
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

/** Real estate marketing (Figma 3:168): copy beside a pinned polaroid, then the six uses. */
export const renderingMarketing: RenderingMarketingProps = {
  eyebrow: "Real estate marketing",
  headline: headline("Real estate marketing visualisation for [better project presentation]."),
  paragraphs: [
    "Buyers need to understand a property's design, layout and overall experience. Our marketing visualisation helps developers present projects through engaging 3D content.",
    "From photorealistic exteriors and interiors to floor plans, landscapes and township renders, we create assets that promote your property on every platform.",
  ],
  polaroid: {
    caption: "One render, every channel.",
    image: marketingArt,
    alt: "Paper-craft collage of one property render used on a brochure, a website, a phone and a hoarding.",
  },
  usesHeading: "Where they get used",
  uses: [
    "Real estate project brochures",
    "Property websites and landing pages",
    "Digital advertising campaigns",
    "Social media marketing",
    "Sales and investor presentations",
    "Project launch communication",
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
