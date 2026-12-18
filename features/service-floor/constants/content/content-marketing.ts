import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/content-marketing/Paper-cut writer builds lasting brands_blog.png";
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, ReasonsProps } from "../../types";

/**
 * Floor 03 · Content marketing (/services/content-marketing).
 */

export const contentMarketingMetadata: Metadata = {
  title: "Content Marketing Agency in India | Creative Thinks Media",
  description:
    "Looking for a content marketing agency in India? Creative Thinks Media creates SEO content, blogs, website copy and social media content.",
};

export const contentMarketingHero: HeroProps = {
  floor: "content-marketing",
  headline: headline("[Content marketing] agency in India."),
  intro:
    "Every brand has something worth saying. The challenge is getting people to listen. At Creative Thinks Media, we help businesses communicate their ideas through well-written website content, informative blogs, social media posts and email campaigns. Our content marketing services bring together creative thinking, audience research and SEO to make sure your message reaches the right people.",
  actions: {
    primary: { label: "Start a project", href: links.contact },
    secondary: { label: "Explore our services", href: links.services },
  },
  scene: {
    image: heroScene,
    alt: "Paper-craft writer in glasses at his desk, drafting a blog post on his monitor: the title types out, he pauses to think, the focus keyword is highlighted as the SEO score climbs, and the post is published.",
    x: 618.5,
    width: 640,
    height: 512,
  },
  caption: { text: "Floor 03 · The writers' room", width: 250 },
};

export const contentMarketingIntro: IntroProps = {
  eyebrow: "Floor 03 · The writers' room",
  headline: headline("Good content starts with [understanding your audience]."),
  paragraphs: [
    "Before writing a single word, we take time to understand your business, your customers and what you want to communicate. A website visitor looking for a service needs different information from someone reading an industry blog or following your brand on social media.",
    "That is why we don't believe in one-size-fits-all content. As a content marketing company in Delhi NCR, we create content around your business goals and the questions your audience actually asks.",
    "From website pages and blogs to social media campaigns and email newsletters, we help keep your brand's communication clear, useful and consistent.",
  ],
  tags: [
    { label: "Website content & service pages" },
    { label: "SEO blogs & articles" },
    { label: "Social media posts & captions" },
    { label: "Email newsletters" },
    { label: "Case studies & business stories" },
    { label: "Campaign copy & brand messaging" },
  ],
  height: 603,
};

export const contentMarketingOffer: OfferProps = {
  eyebrow: "Our content marketing services",
  headline: headline("Content for every part of [your brand's journey]."),
  lead: "Different platforms need different kinds of content. We help businesses plan and create the right material for their websites, search engines, social media channels and customer communication.",
  markers: "numbers",
  items: [
    {
      title: "SEO content writing services",
      text: "Your website should give visitors a clear reason to stay and explore. We write SEO-focused content for service pages, landing pages, articles and other website sections. Every piece is planned around relevant search terms while keeping the language natural and easy to understand.",
    },
    {
      title: "Blog writing services",
      text: "A useful blog can answer customer questions, explain your expertise and give people a reason to return to your website. We write researched blogs and articles based on your industry, audience interests and relevant search topics. The aim is to publish information people genuinely want to read.",
    },
    {
      title: "Social media content creation",
      text: "Social media is often where people get their first impression of a brand. We create post ideas, captions, carousel content and campaign messaging that suit your brand's personality and each platform. Whether the goal is to share information, promote a service or start a conversation, we help you communicate naturally.",
    },
    {
      title: "Email marketing content",
      text: "A good email should feel worth opening. We write newsletters, promotional emails, product announcements and customer updates that get to the point without losing your brand's voice. From the subject line to the final call to action, we focus on making every message relevant to its reader.",
    },
    {
      title: "SEO content strategy",
      text: "Publishing content without a plan can make it difficult to see meaningful results. We help businesses decide what to write, which topics to prioritise and how different pages should support each other. Our SEO content strategy includes keyword research, competitor analysis, topic planning and a practical content calendar.",
    },
    {
      title: "Website copywriting services",
      text: "Your website is often the first place potential customers learn about your business. We write homepage content, service descriptions, about pages and landing page copy that explain what you offer and why it matters. The language stays true to your brand while helping visitors understand what to do next.",
    },
  ],
  height: 782,
};

export const contentMarketingReasons: ReasonsProps = {
  eyebrow: "Why Creative Thinks Media?",
  headline: headline("We take the time to get your [brand's voice] right."),
  lead: "Good content is not just about writing well. It should sound like your business, speak to the right people and have a clear purpose. Here is how we approach every content project.",
  columns: 4,
  items: [
    {
      title: "We understand before we write",
      text: "We learn about your business, services, audience and communication goals before starting the content. This helps us create copy that feels relevant to your brand rather than something that could belong to any company.",
    },
    {
      title: "Ideas with a clear purpose",
      text: "Every blog, webpage or social media post should have a reason to exist. We focus on topics and messages that answer questions, explain your offerings or help your audience make informed decisions.",
    },
    {
      title: "SEO without forced keywords",
      text: "Search visibility matters, but content should always be comfortable to read. We use relevant keywords naturally and pay attention to headings, structure and search intent without making the writing sound repetitive.",
    },
    {
      title: "Consistency across platforms",
      text: "Your website, social media and email campaigns should sound like they come from the same brand. We maintain a consistent tone and messaging style across different content formats.",
    },
  ],
  height: 551,
};

export const contentMarketingFaq: FaqProps = {
  headline: headline("Let's talk about [content marketing]."),
  items: [
    {
      question: "What does a content marketing agency do?",
      answer:
        "A content marketing agency helps businesses plan and create content for different platforms. This can include website pages, blogs, social media posts, email campaigns and other materials that inform audiences and support business objectives.",
    },
    {
      question: "What content marketing services does Creative Thinks Media provide?",
      answer:
        "We provide SEO content writing, blog writing, website copywriting, social media content creation, email marketing content and SEO content strategy. Our services can be planned around your business requirements.",
    },
    {
      question: "How does SEO content writing help a website?",
      answer:
        "SEO content writing helps search engines understand what your pages are about while giving visitors useful information. Well-structured content that matches search intent can support organic visibility and attract relevant visitors.",
    },
    {
      question: "How often should a business publish blogs?",
      answer:
        "There is no fixed publishing schedule that works for every business. It depends on your industry, audience and available resources. A consistent schedule with useful, well-researched articles is generally more valuable than publishing frequently just for the sake of it.",
    },
    {
      question: "Do you provide website content writing services?",
      answer:
        "Yes. We write content for homepages, service pages, landing pages, about us sections and other website pages. Our focus is on clear communication, natural language and relevant SEO keywords.",
    },
    {
      question: "Can you create content for different social media platforms?",
      answer:
        "Yes. We develop social media captions, post ideas, carousel content and campaign messaging. Content is planned according to the platform, target audience and communication goals.",
    },
    {
      question: "What is included in an SEO content strategy?",
      answer:
        "An SEO content strategy typically includes keyword research, search intent analysis, competitor research, topic selection, content planning and internal linking recommendations. It helps businesses organise their content around relevant search opportunities.",
    },
    {
      question: "Which businesses need content marketing services?",
      answer:
        "Almost every business that communicates with customers online can benefit from content marketing. Startups, real estate companies, educational institutions, healthcare brands, retailers and corporate businesses can all use content to explain their offerings and build audience trust.",
    },
  ],
};

export const contentMarketingCta: FinalCtaProps = {
  headline: headline("Have something to say? [Let's find the right words.]"),
  intro: [
    "Whether you need better website content, regular blogs or a complete content marketing plan, we're ready to hear about your project.",
    "Tell us what your business does and what you want to achieve. We'll help you work out the next step.",
  ],
};
