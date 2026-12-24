import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import heroScene from "@/public/images/website/services/digital-marketing/hero-scene.webp";
import { links } from "../floors";
import { headline } from "../paper";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/** Floor 06 · Digital marketing (Figma "Service · Digital marketing · Desktop", 314:1833). */

export const digitalMarketingMetadata: Metadata = pageMetadata({
  path: "/services/digital-marketing",
  title: "Best Digital Marketing Company in Noida, Delhi, SEO Services - CTM",
  description:
    "CTM, Delhi NCR's #1 Digital Marketing Company/services in Noida, Delhi NCR Offers complete Branding solutions like SEO, PPC, SMO, web design services Noida",
  keywords: [
    "best digital marketing company in Noida",
    "digital marketing company in Delhi",
    "digital marketing services in Delhi NCR",
    "SEO services",
    "PPC services",
    "SMO services",
    "web design services Noida",
    "branding solutions",
  ],
});

export const digitalMarketingHero: HeroProps = {
  floor: "digital-marketing",
  headline: headline("[Digital marketing] that moves your business forward."),
  intro:
    "We help businesses strengthen their online presence through SEO, social media marketing, paid advertising and content strategies. Our focus is on reaching the right audience, building brand visibility and creating meaningful business opportunities.",
  actions: {
    primary: { label: "Start a project", href: links.contact },
    secondary: { label: "Explore our services", href: links.services },
  },
  scene: {
    image: heroScene,
    alt: "Paper-craft marketer in a green suit at her laptop, working through Google Analytics, Search Console, Google Ads, Meta Ads Manager, Meta Business Suite and WordPress while bubbles pop up for SEO, SEM, Google Ads, Meta Ads, SMM and content marketing.",
    x: 618.5,
    width: 640,
    height: 512,
  },
  caption: { text: "Floor 06 · The growth desk", width: 240 },
};

export const digitalMarketingIntro: IntroProps = {
  eyebrow: "Floor 06 · The growth desk",
  headline: headline("[Digital marketing] company in Noida, Delhi NCR."),
  paragraphs: [
    "Your customers are online, searching, comparing and making decisions every day. A strong digital presence helps your business stay visible and communicate with the right people.",
    "At Creative Thinks Media, we develop digital marketing strategies that combine creativity, audience understanding and performance analysis. From improving search visibility to managing advertising campaigns, we help businesses make better use of digital platforms.",
  ],
  tags: [
    { label: "SEO" },
    { label: "Social media marketing" },
    { label: "SEM" },
    { label: "Content marketing" },
    { label: "Email marketing" },
    { label: "Influencer marketing" },
  ],
  height: 603,
};

export const digitalMarketingOffer: OfferProps = {
  headline: headline("Six channels. [One digital strategy.]"),
  markers: "numbers",
  items: [
    {
      title: "SEO & organic search",
      text: "Improve your website's visibility on search engines through keyword research, relevant content and search optimisation.",
    },
    {
      title: "Social media marketing",
      text: "Build your brand presence through engaging content, consistent communication and social media campaign management.",
    },
    {
      title: "Google Ads & paid search",
      text: "Reach potential customers through targeted search campaigns designed around your business goals and audience.",
    },
    {
      title: "Content marketing",
      text: "Create useful blogs, website content and marketing communication that helps your audience understand your brand.",
    },
    {
      title: "Display & remarketing",
      text: "Reconnect with relevant audiences through display advertising and remarketing campaigns across digital platforms.",
    },
    {
      title: "Email marketing",
      text: "Stay connected with your audience through planned email communication, promotional campaigns and customer updates.",
    },
  ],
  height: 782,
};

export const digitalMarketingReasons: ReasonsProps = {
  eyebrow: "Benefits of digital marketing",
  headline: headline("What digital marketing can do for [your business]."),
  columns: 4,
  items: [
    {
      title: "Better online visibility",
      text: "Help potential customers find your business through search engines and digital platforms.",
    },
    {
      title: "Relevant audience reach",
      text: "Connect with audiences based on their interests, locations and search behaviour.",
    },
    {
      title: "Measurable campaign performance",
      text: "Understand campaign activity through meaningful performance indicators and reporting.",
    },
    {
      title: "Smarter marketing decisions",
      text: "Use campaign insights to identify opportunities and improve future marketing activities.",
    },
  ],
  height: 551,
};

/** FAQ. */
export const digitalMarketingFaq: FaqProps = {
  eyebrow: "Digital marketing FAQs",
  headline: headline("Frequently asked [questions]."),
  items: [
    {
      question: "What does a digital marketing agency do?",
      answer:
        "A digital marketing agency helps businesses promote their products and services online through SEO, social media, paid advertising, content marketing and other digital channels.",
    },
    {
      question: "Which digital marketing services do you offer?",
      answer:
        "We offer SEO, social media marketing, Google Ads, paid campaigns, content marketing, email marketing and influencer marketing services.",
    },
    {
      question: "How long does digital marketing take to show results?",
      answer:
        "The timeline depends on the marketing channel, competition and campaign objectives. Paid advertising may generate enquiries sooner, while SEO generally requires consistent effort over several months.",
    },
    {
      question: "How do you measure digital marketing performance?",
      answer:
        "We monitor relevant metrics such as website traffic, search visibility, audience engagement, enquiries, conversions and campaign costs, depending on the objectives.",
    },
    {
      question: "What is the budget required for digital marketing?",
      answer:
        "The budget depends on your business goals, competition, target audience and selected marketing channels. We discuss your requirements before recommending a suitable approach.",
    },
  ],
};

export const digitalMarketingCta: FinalCtaProps = {
  headline: headline("Have a [digital marketing goal] in mind?"),
  intro: "Let's understand your business requirements and find the right digital marketing approach to help you move forward.",
};
