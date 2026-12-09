import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/radio/hero-scene.webp";
import { headline } from "../paper";
import type { HeroProps, IntroProps, OfferProps, RatesProps, ReasonsProps } from "../../types";

/** Floor 02 · Radio (Figma "Service · Radio · Desktop", 314:346). */

export const radioMetadata: Metadata = {
  title: "Radio Advertising Agency in Delhi NCR, India | Creative Thinks Media",
  description:
    "FM radio advertising across Delhi NCR, Noida and Gurgaon since FM was privatised in 2001: live reads, sponsored ads and produced spots, planned and voiced by Creative Thinks Media.",
};

export const radioHero: HeroProps = {
  floor: "radio",
  headline: headline("[Radio] advertising agency in Delhi NCR, India."),
  intro:
    "Our founders have worked in radio advertising since FM was privatised in India in 2001. That head start is why we lead radio advertising across Delhi NCR, Noida and Gurgaon.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM water cooler: a man with a coffee cup waves hello while a colleague, made of folded paper, listens in by the window.",
    x: 598.5,
    width: 650,
    height: 450,
  },
  caption: { text: "Floor 02 · On air", width: 200 },
};

export const radioIntro: IntroProps = {
  eyebrow: "Radio advertising",
  headline: headline("Audio spots that are [music to the ears]."),
  paragraphs: [
    "Radio is one of the most loved entertainment media. Our radio team is driven by the urge to create audio that listeners genuinely enjoy hearing.",
    "As an FM radio advertising agency in Delhi, we work out which FM station suits a particular product or service, then plan, write and produce the spot with our seasoned voice artists.",
  ],
  tags: [
    { label: "FM stations across India", width: 234 },
    { label: "Live reads", width: 121 },
    { label: "Sponsored ads", width: 145 },
    { label: "Produced spots", width: 153 },
    { label: "Delhi NCR · Noida · Gurgaon", width: 259 },
  ],
  height: 546,
};

export const radioOffer: OfferProps = {
  headline: headline("Three formats [on air]."),
  lead: "Pick the format that fits your message, your budget and the show your audience already loves.",
  items: [
    {
      title: "Live reads",
      text: "A fundamental yet effective FM technique where the host or anchor of a show reads your message live, in their own voice, to listeners who trust them.",
    },
    {
      title: "Sponsored ads",
      text: "Your brand attached to a show, segment or feature on FM radio in Delhi NCR, Noida and Gurgaon, so listeners hear your name every time it airs.",
    },
    {
      title: "Produced spots",
      text: "A straight read by a solo voice or a group of voice artists, produced with music and effects into a polished spot for your chosen stations.",
    },
  ],
  height: 585,
};

export const radioReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Why brands [tune in] to us."),
  lead: "Choosing us for FM radio advertising is not a matter of words. We value figures and facts.",
  items: [
    {
      title: "Strong network",
      text: "We have a good network of radio stations across the country, so your spot goes where your audience is.",
    },
    {
      title: "Cost effectiveness",
      text: "People often doubt FM rates. In reality FM is cheaper than TV and print, and we help you get more from every rupee.",
    },
    {
      title: "Better reach",
      text: "Listeners are not always tuned in to every show, so we place your spot where and when your audience is actually listening.",
    },
  ],
  height: 549,
};

export const radioRates: RatesProps = {
  eyebrow: "Radio advertising rates",
  headline: headline("Radio advertising [rates] in Delhi NCR."),
  paragraphs: [
    "FM radio advertising rates are cheaper when compared with television and print media advertising.",
    "Share your target city, stations and campaign dates, and we will send the current rates along with a recommended plan.",
  ],
  action: { label: "Ask for radio rates", href: "/#start-a-conversation" },
  note: "On air since FM went private in 2001.",
};
