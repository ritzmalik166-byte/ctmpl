import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/ai-service/Woman and robot with a clean forehead 1.png";
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 10 · AI services (/services/ai-services).
 * The hero is the user's strategist + robot creative, layered and animated in scenes/Ai.Scene.
 */

export const aiServicesMetadata: Metadata = {
  title: "AI Services for Businesses in Noida & Delhi NCR",
  description:
    "Explore AI services for businesses, including AI automation, AI marketing, content creation, AI creatives and video production by Creative Thinks Media.",
};

export const aiServicesHero: HeroProps = {
  floor: "ai-services",
  headline: headline("[AI services] for businesses in Noida & Delhi NCR."),
  headlineSize: "md",
  tagline: "Ideas powered by AI. Creativity driven by people.",
  intro:
    "We help businesses use artificial intelligence to create better marketing content, streamline everyday workflows and develop engaging brand experiences. From AI automation and content creation to creative production and AI-powered marketing solutions, we combine smart technology with human expertise to deliver practical results.",
  actions: {
    primary: { label: "Start a project", href: links.contact },
    secondary: { label: "Explore all services", href: links.services },
  },
  scene: {
    image: heroScene,
    alt: "Paper-craft strategist and a friendly robot work on a creative together: she talks and points at the board, the robot nods with its glowing eyes, data pulses into an AI chip that lights up, the robot taps the picture on the board, and a light bulb switches on above them.",
    x: 618.5,
    width: 640,
    height: 499,
  },
  caption: { text: "Floor 10 · The AI lab", width: 210 },
};

export const aiServicesIntro: IntroProps = {
  eyebrow: "Floor 10 · The AI lab",
  headline: headline("AI marketing agency in Delhi NCR. [Smarter technology. Stronger creative thinking.]"),
  paragraphs: [
    "AI is changing how businesses create, communicate and grow. At Creative Thinks Media, we bring together artificial intelligence, marketing strategy and creative expertise to help brands make the most of these opportunities.",
    "Our team uses AI tools to develop creative concepts, produce marketing content, create videos and simplify repetitive tasks. Whether you want to improve campaign production or explore business process automation, we help turn new technology into practical business applications.",
  ],
  tags: [
    { label: "AI creative services" },
    { label: "AI video production" },
    { label: "AI content creation" },
    { label: "AI automation" },
    { label: "AI implementation" },
    { label: "AI-powered marketing" },
  ],
  height: 603,
};

export const aiServicesOffer: OfferProps = {
  eyebrow: "What we offer",
  headline: headline("AI solutions for businesses that want to [move forward]."),
  lead: "We provide AI services that help businesses improve operational efficiency, strengthen marketing activities and create engaging brand communication.",
  markers: "numbers",
  items: [
    {
      title: "AI creative services",
      text: "Create distinctive brand visuals with generative AI creative services. We develop AI-powered advertising creatives, product visuals, social media graphics and campaign concepts, refined by our creative team to match your brand identity.",
    },
    {
      title: "AI video production services",
      text: "Bring brand stories to life with AI-powered video production. From promotional videos and product presentations to AI avatar videos, voice-overs and social media reels, we combine AI tools with creative direction to produce engaging video content.",
    },
    {
      title: "AI content creation services",
      text: "Develop consistent marketing communication with AI-assisted content creation. We create website copy, blogs, advertising content, product descriptions and social media content, with human editing to maintain originality, clarity and brand tone.",
    },
    {
      title: "AI chatbots & implementation",
      text: "Make customer communication more efficient with AI-powered chatbots and business assistants. We help businesses explore AI implementation services for website and WhatsApp enquiries, automated responses and lead management workflows.",
    },
    {
      title: "AI automation & business process automation",
      text: "Reduce repetitive work and simplify everyday operations with AI automation services. From enquiry management and automated follow-ups to reporting and workflow integration, we help businesses identify processes that can be made more efficient.",
    },
    {
      title: "AI-powered marketing solutions",
      text: "Make marketing workflows smarter with AI-powered marketing solutions. We combine AI-assisted research, campaign planning, advertising copy, creative development and marketing insights to support more effective brand communication.",
    },
  ],
  height: 782,
};

export const aiServicesReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("AI with a [creative team] behind it."),
  lead: "Technology can generate possibilities, but experience and creative thinking make them meaningful. We combine AI capabilities with our understanding of advertising, branding and marketing to deliver solutions that serve real business requirements.",
  columns: 4,
  items: [
    {
      title: "Human creativity, AI efficiency",
      text: "AI supports our creative process, while our designers, writers and strategists guide ideas and refine the final output.",
    },
    {
      title: "Faster creative production",
      text: "Explore more concepts, develop creative variations and streamline content production with AI-assisted workflows.",
    },
    {
      title: "Your brand, your identity",
      text: "Every creative output is developed with attention to your brand's visual identity, communication style and marketing objectives.",
    },
    {
      title: "Practical AI solutions",
      text: "We focus on useful applications of AI, from creative production and marketing support to automation and business workflows.",
    },
  ],
  height: 551,
};

export const aiServicesFaq: FaqProps = {
  headline: headline("Questions about [AI services]."),
  intro: "Explore how AI can support your marketing, creative production and business operations. Here are answers to some common questions about our AI services.",
  items: [
    {
      question: "What AI services does Creative Thinks Media offer?",
      answer:
        "We offer AI creative services, AI video production, AI content creation, AI automation, chatbot solutions, AI implementation and AI-powered marketing solutions for businesses.",
    },
    {
      question: "How can AI services help my business?",
      answer:
        "AI can help businesses streamline repetitive tasks, develop marketing content, create engaging visuals, improve customer communication and support more efficient workflows.",
    },
    {
      question: "Do you provide AI automation services?",
      answer:
        "Yes. We help businesses explore AI automation for customer enquiries, follow-ups, reporting, communication and other repetitive business processes, depending on their requirements.",
    },
    {
      question: "What are generative AI creative services?",
      answer:
        "Generative AI creative services use AI tools to develop visual concepts, advertising creatives, product imagery, promotional graphics and other marketing assets. Our creative team reviews and refines the output to maintain brand consistency.",
    },
    {
      question: "Can you create marketing videos using AI?",
      answer:
        "Yes. Our AI video production services include promotional videos, product videos, AI avatar content, voice-overs and short-form videos for digital marketing campaigns.",
    },
    {
      question: "Do you provide AI implementation services for businesses?",
      answer:
        "Yes. We help businesses identify suitable AI applications, select relevant tools and explore their implementation across marketing, communication, creative production and business workflows.",
    },
    {
      question: "Is AI-generated content reviewed by your team?",
      answer:
        "Yes. We combine AI-assisted production with human review and editing to ensure content is relevant, clear and aligned with your brand's communication requirements.",
    },
    {
      question: "How can I get started with AI services?",
      answer:
        "Share your business requirements and objectives with our team. We will understand your needs and discuss suitable AI creative, marketing or automation solutions for your project.",
    },
  ],
};

export const aiServicesCta: FinalCtaProps = {
  headline: headline("Have an AI project in mind? [Let's make it happen.]"),
  intro: [
    "Looking to create AI-powered marketing content, automate business workflows or explore new creative possibilities? Let's discuss your requirements and find the right AI solutions for your business.",
    "Our team is ready to help you turn your ideas into practical creative and technology-driven solutions.",
  ],
};
