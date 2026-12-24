import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import heroScene from "@/public/images/website/services/print/newspaper-reader.webp"; // 15_Newspaper_Reader.png (2026-12-17)
import { headline } from "../paper";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, RatesProps } from "../../types";

/** Floor 01 · Newspaper ads, /services/newspaper-ad-services (Figma "Service · Print · Desktop", 314:5). */

export const printMetadata: Metadata = pageMetadata({
  path: "/services/newspaper-ad-services",
  title: "Newspaper Advertising Agency in Noida | Creative Thinks Media",
  description:
    "Plan your newspaper advertising with Creative Thinks Media. We help businesses create, design and book classified, display and insert ads in leading newspapers.",
  keywords: [
    "newspaper advertising agency in Noida",
    "newspaper advertising agency in Delhi NCR",
    "classified newspaper ads",
    "display newspaper ads",
    "newspaper insert ads",
    "newspaper advertising rates in Delhi",
  ],
});

export const printHero: HeroProps = {
  floor: "newspaper-ad-services",
  headline: headline("[Newspaper] advertising agency in Noida, Delhi NCR."),
  intro:
    "Every newspaper ad we make is written by a team of brilliant content curators, then placed with our acclaimed newspaper partners such as The Times of India and Hindustan Times.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of a man in a navy suit in a yellow armchair, legs crossed, reading The CTM Times: a front-page ad reading Book the front page, campaign photos and classifieds. He rustles the pages, peeks over the top and thinks out loud in thought bubbles about front pages, jackets and booking the Times of India and Hindustan Times.",
    x: 808,
    width: 460,
    height: 504,
    padding: 10,
  },
  caption: { text: "Floor 01 · The print desk", width: 230 },
};

export const printIntro: IntroProps = {
  eyebrow: "Newspaper advertising",
  headline: headline("Creative newspaper ads that [get your brand noticed]."),
  quote: { author: "Benjamin Franklin", text: "Either write something worth reading or do something worth writing." },
  paragraphs: [
    "Each of our print advertisements pairs an alluring ad copy with enchantingly creative illustration, so your brand, products and services are told in the best possible way.",
    "Newspapers have been a trusted source of information for years, helping people know what is happening around them through news and ads. It would not be wrong to say that newspaper advertising is one of the oldest, yet most effective, forms of advertising.",
  ],
  tags: [
    { label: "The Times of India", width: 186 },
    { label: "Hindustan Times", width: 162 },
    { label: "Classified ads", width: 153 },
    { label: "Display ads", width: 129 },
    { label: "Insert ads", width: 121 },
  ],
  height: 604,
};

export const printOffer: OfferProps = {
  headline: headline("Our [newspaper advertising] services."),
  lead: "From a two line classified to a full page display, we plan the format, write the copy, design the art and book the space.",
  items: [
    {
      title: "Classified newspaper ads",
      text: "The most basic form of newspaper advertising, with short and crisp copy placed in dedicated sections of the paper. Easy on the budget and charged by the number of letters, words or lines, they suit budding and established businesses alike.",
    },
    {
      title: "Display newspaper ads",
      text: "Not confined to a dedicated space, display ads appear alongside regular editorials. A beautifully designed graphic with engaging text, sold by the sq. cm or column cm, from a few columns to a full page.",
    },
    {
      title: "Newspaper insert ads",
      text: "Creative inserts in dailies, weeklies and magazines. They put your brand in front of audiences sorted by pin code and market survey data, and with a little more budget they reach the same readers again and again.",
    },
  ],
  height: 676,
};

export const printRates: RatesProps = {
  eyebrow: "Newspaper advertising rates",
  headline: headline("Newspaper advertising [rates] in Delhi."),
  paragraphs: [
    "Creative Thinks Media, a newspaper advertising agency in Noida, helps people advertise their products and services effectively through newspaper ads.",
    "Readers in their mid twenties and above remain keen newspaper readers, which makes print a dependable way to reach them. Tell us your city, edition and budget and we will share the current rates.",
  ],
  action: { label: "Ask for a rate card", href: "/#start-a-conversation" },
  note: "Our employees bleed printing ink, not merely blood.",
};

/** Final CTA: its own heading; the copy stays the meeting room's default. */
export const printCta: Pick<FinalCtaProps, "headline"> = {
  headline: headline("Let's plan your [newspaper advertising] campaign."),
};

/** FAQ. */
export const printFaq: FaqProps = {
  eyebrow: "Newspaper advertising FAQs",
  headline: headline("Frequently asked [questions]."),
  intro: "Planning a print campaign? Ask us anything and the print desk will answer within a working day.",
  items: [
    {
      question: "Which newspapers can you book my ad in?",
      answer:
        "We book across the leading English, Hindi and regional dailies, including The Times of India and Hindustan Times, city by city or edition by edition.",
    },
    {
      question: "What is the difference between classified and display ads?",
      answer:
        "Classifieds sit in their own section and are charged by the word or line, so they suit tight budgets. Display ads appear beside the news with design and pictures, and are charged by the column centimetre.",
    },
    {
      question: "Do you write and design the ad as well?",
      answer:
        "Yes. Our copywriters and designers write the headline, lay out the ad to the paper's size and send you a proof to approve before anything is booked.",
    },
    {
      question: "How far in advance should I book?",
      answer:
        "Classifieds can often go in within a day or two; display ads and inserts need more notice, especially on festival dates. Tell us your date and we will confirm what is possible.",
    },
    {
      question: "How much does a newspaper ad cost?",
      answer:
        "It depends on the paper, edition, size, colour and day. Ask for a rate card and we will send a clear quote for your plan before you commit.",
    },
  ],
};
