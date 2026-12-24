import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import heroScene from "@/public/images/website/services/digital-marketing/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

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
  headline: headline("Best [digital marketing] company in Delhi NCR."),
  intro:
    "Our digital team places your ads on the best digital spaces across smartphones, tablets and computers, with modules such as SEO, SMM, SEM and content marketing.",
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
  eyebrow: "Digital marketing company in Noida, Delhi",
  headline: headline("Tested, proven and [built to convert]."),
  paragraphs: [
    "Talking about marketing without talking about digital is not fair at all. Whatever the location or size of a business, digital marketing plays a big part in its growth.",
    "We create well tested, analytically proven, cost effective and conversion oriented strategies for brand outreach, lead generation and awareness. As a branding and marketing agency, we understand digital media management and bring brand consultancy to every plan.",
  ],
  tags: [
    { label: "SEO", width: 64 },
    { label: "SMM", width: 64 },
    { label: "SEM", width: 64 },
    { label: "Content marketing", width: 178 },
    { label: "Email marketing", width: 162 },
    { label: "Influencer marketing", width: 202 },
  ],
  height: 603,
};

export const digitalMarketingOffer: OfferProps = {
  headline: headline("Six channels, [one plan]."),
  markers: "numbers",
  items: [
    {
      title: "Content",
      text: "Content communicates and shares information. We create fresh, relevant content people want to read and share.",
    },
    {
      title: "Display",
      text: "Banner ads and other paid online placements designed to engage your audience where they browse.",
    },
    {
      title: "Email marketing",
      text: "Not a new name, but still one of the most dependable ways to stay in touch with customers.",
    },
    {
      title: "Social media",
      text: "Nearly a third of the world is busy posting on Facebook, X and Instagram. We put your brand in those conversations.",
    },
    {
      title: "Search",
      text: "Most decisions now start with a search. We help your brand show up when people look for it.",
    },
    {
      title: "Influencer and affiliate",
      text: "With half the world talking online, voices people already trust can carry your brand further.",
    },
  ],
  height: 782,
};

export const digitalMarketingReasons: ReasonsProps = {
  eyebrow: "Perks of choosing us",
  headline: headline("What you get when you [choose us]."),
  columns: 4,
  items: [
    {
      title: "Improved engagement",
      text: "Reports say 65% of people are turned off when a website gives them nothing to engage with. We fix that.",
    },
    {
      title: "Budget",
      text: "8 out of 10 people misjudge what a digital agency costs. The reality is far more affordable.",
    },
    { title: "Exposure", text: "Reach a mass audience across different locations from a single campaign." },
    { title: "Better results", text: "Digital lets you see the stats of every ad, so you always know what is working." },
  ],
  height: 551,
};

/** FAQ. */
export const digitalMarketingFaq: FaqProps = {
  headline: headline("Questions about [growing online]."),
  intro: "Not sure where to start? Book a short call and the growth room will suggest a first step for your budget.",
  items: [
    {
      question: "What does a digital marketing agency do?",
      answer:
        "It helps people find and choose your brand online through search, social media, ads, content and email, and measures what each rupee brings back.",
    },
    {
      question: "Which services do you offer?",
      answer:
        "SEO, Google and Meta ads, social media management, content and video, email and WhatsApp campaigns, and reporting that shows leads and sales, not just likes.",
    },
    {
      question: "How soon will I see results?",
      answer:
        "Paid ads can bring enquiries within days of launch; SEO and social media build steadily over months. We set expectations for each channel before we start.",
    },
    {
      question: "How do you report on results?",
      answer:
        "You get a regular report with the numbers that matter to you, such as leads, cost per lead and sales, with what we learned and what we will change next.",
    },
    {
      question: "What budget do I need?",
      answer:
        "It depends on your goals, market and channels. We can start small, prove what works and then scale the budget where it pays back.",
    },
  ],
};
