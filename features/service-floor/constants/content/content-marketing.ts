import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/creative-agency/hero-scene.webp";
import { headline } from "../paper";
import type { FaqProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 03 · Content marketing (/services/content-marketing).
 * Placeholder copy until the final content arrives; the hero borrows the idea-wall scene.
 */

export const contentMarketingMetadata: Metadata = {
  title: "Content Marketing Agency in Noida, Delhi NCR | Creative Thinks Media",
  description:
    "Blogs, articles, videos, newsletters and social content planned around what your customers search for, written and designed by Creative Thinks Media, Noida.",
};

export const contentMarketingHero: HeroProps = {
  floor: "content-marketing",
  headline: headline("[Content marketing] agency in Noida, Delhi NCR."),
  headlineSize: "md",
  intro:
    "Good content earns attention instead of buying it. We plan, write and design stories your customers want to read, watch and share, and make sure search engines find them too.",
  scene: {
    image: heroScene,
    alt: "Paper-cut idea wall: a cork board with a paper light bulb switching on, sticky notes tied with red thread, a type specimen card, a mood board and a pencil sketching a logo.",
    x: 618.5,
    width: 640,
    height: 480,
  },
  caption: { text: "Floor 03 · The writers' room", width: 250 },
};

export const contentMarketingIntro: IntroProps = {
  eyebrow: "Content marketing agency in Delhi NCR",
  headline: headline("Stories that people [actually read]."),
  paragraphs: [
    "People skip ads, but they rarely skip something useful. Content marketing puts helpful, interesting material in front of your audience at every step, from the first search to the final purchase.",
    "Our writers, designers and SEO team work from one content calendar, so every blog, video and post has a purpose, a keyword and a clear next step for the reader.",
  ],
  tags: [
    { label: "Blogs", width: 74 },
    { label: "Articles", width: 92 },
    { label: "Videos", width: 82 },
    { label: "Newsletters", width: 122 },
    { label: "Case studies", width: 132 },
    { label: "Social content", width: 148 },
  ],
  height: 603,
};

export const contentMarketingOffer: OfferProps = {
  headline: headline("Six kinds of content, [one calendar]."),
  markers: "numbers",
  items: [
    { title: "Content strategy", text: "Audience research, topics and a monthly calendar tied to your business goals." },
    { title: "Blogs and articles", text: "Search-friendly long reads that answer real questions and bring steady traffic." },
    { title: "Video content", text: "Explainers, short reels and interviews that make complex ideas easy to follow." },
    { title: "Social media content", text: "Posts, carousels and captions written for each platform, in your brand's voice." },
    { title: "Email newsletters", text: "Regular letters that keep customers close and bring them back to your website." },
    { title: "E-books and case studies", text: "In-depth material that builds trust and turns readers into qualified leads." },
  ],
  height: 782,
};

export const contentMarketingReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Content that [earns its place]."),
  columns: 4,
  items: [
    { title: "Search first", text: "Every piece starts with keyword research, so it is found long after it is published." },
    { title: "One voice", text: "A single style guide keeps your blogs, posts and emails sounding like one brand." },
    { title: "In-house team", text: "Writers, designers and video editors under one roof in Noida." },
    { title: "Measured", text: "Monthly reports on traffic, engagement and leads from every piece of content." },
  ],
  height: 551,
};

export const contentMarketingFaq: FaqProps = {
  headline: headline("Questions about [content marketing]."),
  intro: "Not sure what to publish first? Book a short call and the writers' room will suggest a starting plan.",
  items: [
    {
      question: "What is content marketing?",
      answer:
        "It is the practice of creating useful blogs, videos, posts and emails that attract the right audience and guide them towards choosing your brand.",
    },
    {
      question: "How often should we publish?",
      answer: "Consistency matters more than volume. Most brands start with two to four blogs a month plus regular social posts, then grow from there.",
    },
    {
      question: "Do you write for technical industries?",
      answer: "Yes. Our writers research each topic and work with your experts so the content is accurate as well as easy to read.",
    },
    {
      question: "How soon will content show results?",
      answer: "Social and email content can work within weeks; search traffic from blogs usually builds over three to six months.",
    },
  ],
};
