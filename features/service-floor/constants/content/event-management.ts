import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/event-management/hero-scene.webp";
import { headline } from "../paper";
import type { HeroProps, IntroProps, OfferProps } from "../../types";

/** Floor 04 · Event management (Figma "Service · Event management · Desktop", 314:1181). */

export const eventManagementMetadata: Metadata = {
  title: "Event Management Company in Noida, Delhi | Creative Thinks Media",
  description:
    "1000+ events organised: launches, MICE, seminars, conferences, executive retreats and celebrations, planned and run end to end by Creative Thinks Media.",
};

export const eventManagementHero: HeroProps = {
  floor: "event-management",
  headline: headline("[Event] management company in Noida, Delhi."),
  headlineSize: "md",
  intro:
    "Amazing ambience, an engaging crowd, awe inspiring décor and a witty host. Events are where the magic happens for corporations these days.",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the planning room: a woman ticks off “Launch night, MICE, Awards” on a whiteboard while a colleague cheers with both arms up.",
    x: 648.5,
    width: 600,
    height: 500,
  },
  caption: { text: "Floor 04 · Party planning", width: 250 },
};

export const eventManagementIntro: IntroProps = {
  eyebrow: "Event management",
  headline: headline("An [emotional bond], built in a single evening."),
  paragraphs: [
    "An event is all you need to build an emotional bond between your target audience and your products or services, and to give them a different perspective on your brand.",
    "Over the years we have mastered well orchestrated corporate events: seminars, conferences, executive retreats, launches and celebrations, planned and run end to end.",
  ],
  tags: [
    { label: "1000+ events organised", width: 218 },
    { label: "Seminars", width: 105 },
    { label: "Conferences", width: 129 },
    { label: "Executive retreats", width: 186 },
    { label: "Launches", width: 105 },
  ],
  height: 546,
};

export const eventManagementOffer: OfferProps = {
  headline: headline("[Eight kinds] of events we manage."),
  markers: "numbers",
  columns: 4,
  items: [
    {
      title: "Social events",
      text: "Anniversaries, birthdays and weddings. Intimate guests, smiling faces and the warm aura of family gatherings.",
    },
    {
      title: "Brand and product launches",
      text: "The first impression is the last impression, so we make your launch one people remember.",
    },
    {
      title: "MICE",
      text: "Meetings, incentives, conferences and exhibitions, a crucial part of any brand’s marketing campaign.",
    },
    { title: "Employee appreciation", text: "Employees are the true assets of a company. We help you thank them properly." },
    {
      title: "Corporate celebrations",
      text: "Companies rarely find time to celebrate what they achieve. We make that time count.",
    },
    {
      title: "Educational client events",
      text: "Informative events that pair great products with the right marketing story for your clients.",
    },
    { title: "Client appreciation", text: "Clients keep a business in the market. Events that show them they are valued." },
    {
      title: "Board meetings and retreats",
      text: "Internal meetings and retreats that keep an organisation running smoothly.",
    },
  ],
  height: 834,
};
