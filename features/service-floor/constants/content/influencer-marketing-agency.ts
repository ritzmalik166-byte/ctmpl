import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/influncer-marketing/CTM_Influencer_Marketing_Hero_Taller_Filmmaker 1.png";
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 08 · Influencer marketing (/services/influencer-marketing-agency).
 * The hero borrows the growth-room scene.
 */

export const influencerMarketingMetadata: Metadata = {
  title: "Influencer Marketing Agency in India | Creative Thinks Media",
  description:
    "Influencer marketing agency in India and Delhi NCR: influencer discovery, Instagram and YouTube campaigns, micro influencers and campaign management by Creative Thinks Media.",
};

export const influencerMarketingHero: HeroProps = {
  floor: "influencer-marketing-agency",
  headline: headline("[Influencer marketing] agency in India."),
  intro:
    "The right recommendation can make people look twice at a brand. At Creative Thinks Media, we help businesses connect with influencers who understand their audience and know how to create content people genuinely enjoy. From finding the right creators to managing campaigns across Instagram, YouTube and other social platforms, we make influencer marketing easier for brands and more meaningful for their audiences.",
  actions: { primary: { label: "Let's plan your campaign", href: links.contact } },
  scene: {
    image: heroScene,
    alt: "Paper-craft influencer in a rose suit, seated at a table of beauty products, talks to camera and presents a pump bottle that glints as she turns it to the lens, while a camerawoman films her on a phone gimbal; the phone shows the live feed and hearts and comments float off it.",
    x: 618.5,
    width: 640,
    height: 554,
  },
  caption: { text: "Floor 08 · Creator lounge", width: 230 },
};

export const influencerMarketingIntro: IntroProps = {
  eyebrow: "Influencer marketing agency in Delhi NCR",
  headline: headline("Making brand connections through [the right voices]."),
  paragraphs: [
    "People don't connect with brands through advertising alone. They also listen to creators they follow, watch and trust. That's what makes influencer marketing an important part of modern brand communication.",
    "As an influencer marketing company in India, Creative Thinks Media helps businesses build meaningful relationships with content creators and their audiences. We understand your brand, identify suitable influencers and plan collaborations that feel natural rather than forced.",
    "Whether you want to introduce a new product, increase brand awareness or reach customers in a particular market, we bring the right people and campaign ideas together to make it happen. From social media influencer marketing to regional creator campaigns, we focus on building partnerships that support your brand's goals.",
  ],
  tags: [
    { label: "Instagram influencer marketing" },
    { label: "YouTube influencer marketing" },
    { label: "Micro influencer marketing" },
    { label: "Regional influencer marketing" },
    { label: "Reels and short-form video content" },
    { label: "User-generated content (UGC)" },
  ],
  height: 603,
};

export const influencerMarketingOffer: OfferProps = {
  eyebrow: "What we offer",
  headline: headline("Influencer marketing services that bring [brands and creators] together."),
  lead: "Every brand has a different audience, message and marketing objective. We plan our influencer marketing services around what your business wants to achieve.",
  markers: "numbers",
  items: [
    {
      title: "Influencer discovery and selection",
      text: "Finding the right influencer takes more than looking at follower counts. We identify creators based on their content style, audience demographics, engagement and relevance to your industry.",
    },
    {
      title: "Influencer campaign strategy",
      text: "A successful campaign starts with a clear plan. We develop campaign ideas, select suitable platforms, define deliverables and establish timelines to keep every collaboration focused on your marketing objectives.",
    },
    {
      title: "Instagram influencer marketing",
      text: "From Instagram Reels and Stories to product features and brand collaborations, we help businesses connect with relevant Instagram creators who can introduce their offerings in an engaging way.",
    },
    {
      title: "YouTube influencer marketing",
      text: "YouTube gives creators more room to explain, demonstrate and review products. We coordinate brand integrations, product reviews, dedicated videos and creator collaborations that help audiences understand your brand.",
    },
    {
      title: "Micro influencer marketing",
      text: "Sometimes a smaller, highly relevant community can be more valuable than a large following. We connect brands with micro influencers who have engaged audiences and a genuine connection with their followers.",
    },
    {
      title: "Influencer campaign management",
      text: "Managing multiple creators requires proper coordination. We handle creator communication, campaign briefs, content approvals, publishing schedules and performance tracking to keep campaigns organised.",
    },
  ],
  height: 782,
};

export const influencerMarketingReasons: ReasonsProps = {
  eyebrow: "Why choose Creative Thinks Media?",
  headline: headline("Influencer marketing with a [clear purpose]."),
  lead: "Choosing an influencer marketing agency is about finding a team that understands both your brand and your audience. We bring planning, creative thinking and campaign coordination together to make collaborations work smoothly.",
  items: [
    {
      title: "Creators who fit your brand",
      text: "We look beyond follower numbers and focus on audience relevance, content quality and engagement before recommending creators.",
    },
    {
      title: "Campaigns planned around your goals",
      text: "Whether the objective is awareness, engagement, website traffic or product promotion, we plan the campaign around what you want to achieve.",
    },
    {
      title: "Collaborations that feel natural",
      text: "People respond better to content that feels genuine. We encourage creator collaborations that allow influencers to communicate your brand message in their own style.",
    },
    {
      title: "Complete campaign coordination",
      text: "From the first discussion to the final post, we help manage creator communication, deliverables, approvals and publishing schedules.",
    },
    {
      title: "Performance you can understand",
      text: "We track relevant campaign metrics such as reach, impressions, engagement, clicks and conversions wherever tracking is available.",
    },
  ],
  height: 551,
};

export const influencerMarketingFaq: FaqProps = {
  headline: headline("Questions about [influencer marketing]."),
  items: [
    {
      question: "What does an influencer marketing agency do?",
      answer:
        "An influencer marketing agency helps brands connect with suitable social media creators to promote their products, services or campaigns. This includes influencer discovery, campaign planning, creator coordination, content approvals and performance tracking.",
    },
    {
      question: "How do you choose the right influencers for a brand?",
      answer:
        "We consider the influencer's audience, location, content quality, engagement, industry relevance and previous brand collaborations. The aim is to find creators whose followers are a good match for your target customers.",
    },
    {
      question: "Is micro influencer marketing effective for businesses?",
      answer:
        "Yes. Micro influencers can help brands reach smaller, more focused communities. Their content can be particularly useful when a business wants to connect with a specific audience, location or interest group.",
    },
    {
      question: "Do you provide Instagram and YouTube influencer marketing services?",
      answer:
        "Yes. We coordinate influencer campaigns across Instagram and YouTube, including Reels, Stories, product integrations, reviews and sponsored video content, depending on your campaign requirements.",
    },
    {
      question: "Do you offer influencer marketing services in Delhi NCR?",
      answer:
        "Yes. Creative Thinks Media is based in Noida and works with brands looking for influencer marketing services across Delhi NCR and other parts of India. Campaigns can be planned around local, regional or national audiences.",
    },
    {
      question: "How do you measure the success of an influencer campaign?",
      answer:
        "Campaign performance can be evaluated through reach, impressions, engagement, video views, website visits, enquiries and conversions. We use relevant campaign metrics to understand what worked and where improvements can be made.",
    },
  ],
};

export const influencerMarketingCta: FinalCtaProps = {
  headline: headline("Have a brief? [Let's make it happen.]"),
  intro: [
    "Your next campaign could start with the right conversation.",
    "Looking to introduce your brand to new audiences or build stronger connections with your customers? Let's discuss your goals and find the right creators to bring your campaign to life.",
  ],
  action: { label: "Let's talk about your campaign", href: links.contact },
};
