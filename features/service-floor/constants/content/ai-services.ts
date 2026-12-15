import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/creative-agency/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 10 · AI services (/services/ai-services).
 * Placeholder copy until the final content arrives; the hero borrows the idea-wall scene.
 */

export const aiServicesMetadata: Metadata = {
  title: "AI Marketing Services in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "AI creatives, AI videos, chatbots and marketing automation, guided by human creativity: AI services for brands from Creative Thinks Media, Noida.",
};

export const aiServicesHero: HeroProps = {
  floor: "ai-services",
  headline: headline("[AI services] for brands in Noida, Delhi NCR."),
  headlineSize: "md",
  intro:
    "Ideas powered by AI, refined by people. We use AI to make creatives, videos and campaigns faster and smarter, while our team keeps every piece on brand.",
  scene: {
    image: heroScene,
    alt: "Paper-cut idea wall: a cork board with a paper light bulb switching on, sticky notes tied with red thread, a mood board and a pencil sketching a logo that gets inked in colour.",
    x: 618.5,
    width: 640,
    height: 480,
  },
  caption: { text: "Floor 10 · The AI lab", width: 210 },
};

export const aiServicesIntro: IntroProps = {
  eyebrow: "AI marketing agency in Delhi NCR",
  headline: headline("Faster ideas, [human touch]."),
  paragraphs: [
    "AI has changed how marketing is made. Visuals, videos, copy and customer replies that took weeks can now be ready in days, if they are guided by people who know the brand.",
    "We combine AI tools with our designers, writers and strategists to produce more creative options, test them quickly and automate the repetitive parts of your marketing.",
  ],
  tags: [
    { label: "AI creatives", width: 124 },
    { label: "AI videos", width: 104 },
    { label: "Chatbots", width: 98 },
    { label: "Automation", width: 116 },
    { label: "AI copy", width: 88 },
    { label: "Analytics", width: 102 },
  ],
  height: 603,
};

export const aiServicesOffer: OfferProps = {
  headline: headline("Six ways AI [works for you]."),
  markers: "numbers",
  items: [
    { title: "AI creatives", text: "Campaign visuals and social creatives generated with AI and polished by our designers." },
    { title: "AI video", text: "Product videos, avatars and voice-overs produced in a fraction of the usual time." },
    { title: "Chatbots and assistants", text: "Website and WhatsApp bots that answer questions and capture leads around the clock." },
    { title: "Marketing automation", text: "Emails, follow-ups and reports that run themselves once they are set up." },
    { title: "AI copywriting", text: "Ad copy, product descriptions and posts drafted with AI and edited by writers." },
    { title: "Data and insights", text: "AI-assisted analysis of campaigns and customers to show what to do next." },
  ],
  height: 782,
};

export const aiServicesReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("AI with a [creative team] behind it."),
  columns: 4,
  items: [
    { title: "Human review", text: "Every AI output is checked and refined by our team before you see it." },
    { title: "Faster delivery", text: "More options, quicker rounds and shorter timelines on every project." },
    { title: "On brand", text: "Your brand's colours, tone and rules built into every prompt and template." },
    { title: "Responsible use", text: "Licensed tools and careful handling of your data and content." },
  ],
  height: 551,
};

export const aiServicesFaq: FaqProps = {
  headline: headline("Questions about [AI services]."),
  intro: "Curious where AI fits in your marketing? Book a short call and we will suggest a first project.",
  items: [
    {
      question: "Will AI replace our creative team?",
      answer: "No. AI speeds up drafts and options; people still set the strategy, judge the ideas and make the final calls.",
    },
    {
      question: "Are AI-generated images safe to use in ads?",
      answer: "We use licensed tools and review every output for quality and rights before it is used in a campaign.",
    },
    {
      question: "Can you build a chatbot for our website?",
      answer: "Yes. We can set up chatbots for your website or WhatsApp that answer common questions and pass leads to your team.",
    },
    {
      question: "How do we get started?",
      answer: "Most brands start with one small project, such as AI creatives for a campaign, and expand once they see the results.",
    },
  ],
};
