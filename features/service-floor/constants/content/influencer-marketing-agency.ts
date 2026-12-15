import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/digital-marketing/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 08 · Influencer marketing (/services/influencer-marketing-agency).
 * Placeholder copy until the final content arrives; the hero borrows the growth-room scene.
 */

export const influencerMarketingMetadata: Metadata = {
  title: "Influencer Marketing Agency in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "Instagram, YouTube and regional creators matched to your brand: influencer discovery, briefs, content approvals and reporting by Creative Thinks Media.",
};

export const influencerMarketingHero: HeroProps = {
  floor: "influencer-marketing-agency",
  headline: headline("[Influencer marketing] agency in Noida, Delhi NCR."),
  headlineSize: "md",
  intro:
    "People trust people. We connect your brand with creators your audience already follows, and turn their recommendations into reach, engagement and sales.",
  scene: {
    image: heroScene,
    alt: "Paper-cut growth room: a phone post gathers likes as hearts and comments float out, a search card lands on the top result and a chart climbs with an arrow breaking out of the card.",
    x: 648.5,
    width: 620,
    height: 500,
  },
  caption: { text: "Floor 08 · Creator lounge", width: 230 },
};

export const influencerMarketingIntro: IntroProps = {
  eyebrow: "Influencer marketing agency in Delhi NCR",
  headline: headline("Voices your audience [already trusts]."),
  paragraphs: [
    "A recommendation from a favourite creator often does more than a dozen ads. Influencer marketing lets your brand join conversations people are already having.",
    "We find creators who fit your category and audience, write clear briefs, approve content with you and track every post, so each campaign is measured and repeatable.",
  ],
  tags: [
    { label: "Instagram", width: 104 },
    { label: "YouTube", width: 92 },
    { label: "Reels", width: 70 },
    { label: "Micro creators", width: 144 },
    { label: "Regional creators", width: 168 },
    { label: "UGC", width: 64 },
  ],
  height: 603,
};

export const influencerMarketingOffer: OfferProps = {
  headline: headline("Creators, campaigns and [clear results]."),
  markers: "numbers",
  items: [
    { title: "Creator discovery", text: "Creators chosen by audience, engagement and fit, not follower count alone." },
    { title: "Campaign strategy", text: "Goals, platforms, formats and timelines planned before anyone is briefed." },
    { title: "Briefs and approvals", text: "Clear briefs and a simple approval flow so every post stays on brand." },
    { title: "Content creation", text: "Reels, videos, stories and reviews made by creators in their own style." },
    { title: "Paid amplification", text: "The best performing posts boosted as ads to reach even more people." },
    { title: "Reporting", text: "Reach, engagement, clicks and sales from every creator, in one report." },
  ],
  height: 782,
};

export const influencerMarketingReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Influence you can [measure]."),
  columns: 4,
  items: [
    { title: "Vetted creators", text: "We check audiences for fake followers before any creator is booked." },
    { title: "Any budget", text: "From nano creators to well-known faces, campaigns that fit your spend." },
    { title: "On brand", text: "Every post is reviewed against your brief before it goes live." },
    { title: "Real numbers", text: "Tracked links and codes show what each creator really brought in." },
  ],
  height: 551,
};

export const influencerMarketingFaq: FaqProps = {
  headline: headline("Questions about [influencer marketing]."),
  intro: "Not sure which creators fit your brand? Book a short call and we will share a first shortlist.",
  items: [
    {
      question: "How do you choose influencers?",
      answer: "We look at audience location, age and interests, engagement rate, content quality and past brand work, then shortlist creators who fit your goals.",
    },
    {
      question: "Micro or macro influencers: which is better?",
      answer: "Micro creators usually bring higher engagement and lower costs; macro creators bring reach. Most campaigns work best with a mix.",
    },
    {
      question: "Can we approve the content first?",
      answer: "Yes. Every script and post is shared with you for approval before it is published.",
    },
    {
      question: "How do you measure results?",
      answer: "With reach, engagement, tracked links and discount codes, so you can see the traffic and sales each creator drives.",
    },
  ],
};
