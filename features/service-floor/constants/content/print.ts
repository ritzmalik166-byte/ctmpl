import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/print/hero-scene.webp";
import { headline } from "../paper";
import type { HeroProps, IntroProps, OfferProps, RatesProps } from "../../types";

/** Floor 01 · Print (Figma "Service · Print · Desktop", 314:5). */

export const printMetadata: Metadata = {
  title: "Newspaper Advertising Agency in Noida, Delhi | Creative Thinks Media",
  description:
    "Classified, display and insert ads in The Times of India, Hindustan Times and more: alluring copy and creative art, planned, written, designed and booked by Creative Thinks Media.",
};

export const printHero: HeroProps = {
  floor: "print",
  headline: headline("[Newspaper] advertising agency in Noida, Delhi."),
  intro:
    "Every print ad we make is written by a team of brilliant content curators, then placed with our acclaimed print partners such as The Times of India and Hindustan Times.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM filing room: an open folder with a blank sheet and an Approved stamp, and a woman in a green blazer raising a rubber stamp beside the filing cabinet.",
    x: 648.5,
    width: 620,
    height: 500,
  },
  caption: { text: "Floor 01 · The print desk", width: 230 },
};

export const printIntro: IntroProps = {
  eyebrow: "Print advertising",
  headline: headline("Alluring copy and creative art that [tell your story]."),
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
  headline: headline("Three ways into the [morning paper]."),
  lead: "From a two line classified to a full page display, we plan the format, write the copy, design the art and book the space.",
  items: [
    {
      title: "Classified ads",
      text: "The most basic form of print advertising, with short and crisp copy placed in dedicated sections of the paper. Easy on the budget and charged by the number of letters, words or lines, they suit budding and established businesses alike.",
    },
    {
      title: "Display ads",
      text: "Not confined to a dedicated space, display ads appear alongside regular editorials. A beautifully designed graphic with engaging text, sold by the sq. cm or column cm, from a few columns to a full page.",
    },
    {
      title: "Insert ads",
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
