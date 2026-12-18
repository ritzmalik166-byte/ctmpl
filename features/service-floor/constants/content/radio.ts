import type { Metadata } from "next";
import heroScene from "@/public/images/website/services/radio/podcast-hosts.webp"; // 17_Podcast_Hosts.png (2026-12-17)
import { headline } from "../paper";
import { links } from "../floors";
import type { FaqProps, FinalCtaProps, HeroProps, IntroProps, OfferProps, RatesProps, ReasonsProps } from "../../types";

/** Floor 02 · Radio (Figma "Service · Radio · Desktop", 314:346). */

export const radioMetadata: Metadata = {
  title: "Radio Advertising Agency in India | Creative Thinks Media",
  description:
    "Looking for a radio advertising agency in India? Creative Thinks Media offers FM radio ad production, media planning and booking across Delhi NCR and India.",
};

export const radioHero: HeroProps = {
  floor: "radio",
  headline: headline("[Radio] advertising agency in India."),
  tagline: "Make your brand heard. Make your message remembered.",
  intro: [
    "Radio continues to be an effective way for brands to connect with people during their daily routines. Whether they are travelling to work, driving through the city or listening to their favourite FM shows, a well-planned radio campaign can put your brand in the middle of their day.",
    "Creative Thinks Media is a radio advertising agency in India helping businesses reach the right listeners through creative radio commercials, strategic media planning and FM radio advertising. From developing the first idea to producing the final advertisement and booking airtime, we manage every stage of your campaign.",
  ],
  actions: { primary: { label: "Plan your radio campaign", href: links.contact } },
  scene: {
    image: heroScene,
    alt: "Paper-craft podcast hosts at a round wooden table take turns on air: a bearded man in a green blazer talks and gestures with his open hand while a woman in a plum blazer listens, chin on her hand, then answers; sound rings pulse off their yellow microphones and steam curls from their mugs.",
    x: 598.5,
    width: 650,
    height: 433,
    padding: 24,
  },
  caption: { text: "Floor 02 · On air", width: 200 },
};

export const radioIntro: IntroProps = {
  eyebrow: "Radio advertising services",
  headline: headline("Radio advertising services that [bring your brand to life]."),
  paragraphs: [
    "A successful radio campaign needs more than just airtime. It needs the right message, the right voice and the right station.",
    "As an experienced radio advertisement agency, we bring creative production and media planning together to help businesses communicate with their target audience. Whether you want to promote a new product, announce an offer, build brand awareness or reach customers in a particular city, we plan radio campaigns around your objectives.",
    "Our radio advertising services cover FM stations across Delhi NCR and other major markets in India. Our radio advertising solutions include:",
  ],
  tags: [
    { label: "FM radio advertising across India" },
    { label: "Radio commercial production" },
    { label: "Radio media planning and buying" },
    { label: "FM radio ad booking" },
    { label: "RJ mentions and live reads" },
    { label: "Sponsored radio programmes" },
    { label: "Radio jingle production" },
  ],
  height: 546,
};

export const radioOffer: OfferProps = {
  eyebrow: "Radio advertising formats",
  headline: headline("Choose the right [radio advertising format]."),
  lead: "Every brand has a different message and audience. We help you select the radio advertising format that works best for your campaign.",
  items: [
    {
      title: "Live RJ mentions",
      text: "Connect with listeners through live brand mentions by radio jockeys. RJ endorsements allow your message to become part of a familiar radio show, helping you communicate in a more natural and engaging way.",
    },
    {
      title: "Radio commercials",
      text: "Give your brand a distinctive voice with professionally produced radio advertisements. From promotional announcements to storytelling-led commercials, we create audio spots that communicate your message clearly.",
    },
    {
      title: "Sponsored radio shows",
      text: "Associate your brand with popular FM programmes, special segments and radio features. Sponsorship opportunities help businesses build visibility through repeated association with relevant content.",
    },
  ],
  height: 585,
};

/** Radio media planning (the offer's index cards, a second time). */
export const radioPlanning: OfferProps = {
  eyebrow: "Radio media planning",
  headline: headline("Radio media planning that reaches [the right audience]."),
  lead: "Choosing a radio station is only one part of planning a successful campaign. The city, audience profile, language, programme and time slot also matter. Our radio media planning team studies your campaign requirements and recommends suitable FM stations and advertising schedules. From a single-city promotion to a multi-city campaign, we help you plan your radio advertising investment more effectively.",
  markers: "numbers",
  items: [
    { title: "Audience research", text: "Understanding the people you want to reach and their listening preferences." },
    { title: "Station selection", text: "Identifying suitable FM stations based on your target market and campaign objectives." },
    { title: "Time slot planning", text: "Selecting appropriate advertising slots, including morning and evening drive-time opportunities." },
    { title: "Campaign scheduling", text: "Planning the frequency and duration of advertisements across selected stations." },
    { title: "Media buying", text: "Coordinating with radio networks and negotiating available advertising rates." },
    { title: "Campaign monitoring", text: "Following up on scheduled broadcasts and coordinating campaign reports." },
  ],
};

export const radioReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("Why choose Creative Thinks Media for [radio advertising]?"),
  lead: "The success of a radio campaign depends on how well creativity and media execution work together. At Creative Thinks Media, we bring both under one roof.",
  items: [
    {
      title: "Experience in radio advertising",
      text: "Our founders have been associated with radio advertising since FM radio was privatised in India in 2001. This experience gives us an understanding of radio media, creative production and campaign planning.",
    },
    {
      title: "Strong radio station network",
      text: "We coordinate with leading FM radio networks across India to help brands explore suitable advertising opportunities in their target markets.",
    },
    {
      title: "Creative radio ad production",
      text: "From scriptwriting and voice casting to recording and sound design, we focus on creating commercials that sound natural and communicate effectively.",
    },
    {
      title: "Strategic media planning",
      text: "We consider your target audience, campaign location, budget and advertising objectives before recommending a radio media plan.",
    },
    {
      title: "Complete campaign management",
      text: "You don't need to coordinate separately with creative teams, production studios and radio stations. We manage the process from the initial concept to final media booking.",
    },
  ],
  height: 549,
};

export const radioRates: RatesProps = {
  eyebrow: "Radio advertising rates in India",
  headline: headline("How much does [radio advertising] cost in India?"),
  paragraphs: [
    "The cost of radio advertising depends on several factors, including the selected FM station, city, time slot, advertisement duration and number of broadcasts.",
    "A campaign targeting a single city will have different media requirements from one covering multiple cities. Similarly, prime-time advertising and sponsorship opportunities may have different pricing structures.",
    "At Creative Thinks Media, we help businesses explore suitable radio advertising options based on their campaign objectives and available budget.",
  ],
  action: { label: "Get radio advertising rates", href: links.contact },
  note: "Get a customised radio plan with estimated media costs and booking details.",
};

/** FAQ. */
export const radioFaq: FaqProps = {
  headline: headline("Frequently asked questions about [radio advertising]."),
  items: [
    {
      question: "What does a radio advertising agency do?",
      answer:
        "A radio advertising agency helps businesses plan, produce and broadcast advertisements on FM radio stations. Services generally include campaign strategy, scriptwriting, voice-over recording, radio commercial production, media planning and airtime booking.",
    },
    {
      question: "Which are the top radio advertising agencies in India?",
      answer:
        "When comparing top radio advertising agencies in India, businesses should consider creative production capabilities, radio station relationships, media planning experience, market coverage and campaign management. Creative Thinks Media offers integrated radio advertising and production solutions for brands across India.",
    },
    {
      question: "What radio advertising services does Creative Thinks Media provide?",
      answer:
        "We offer radio commercial production, FM radio advertising, media planning and buying, radio ad booking, RJ mentions, sponsored programmes, voice-over services and jingle production.",
    },
    {
      question: "Can I book FM radio advertisements in Delhi NCR?",
      answer:
        "Yes. We help businesses plan and book FM radio advertising campaigns across Delhi, Noida, Gurgaon and other parts of Delhi NCR, depending on station availability and campaign requirements.",
    },
    {
      question: "How much does an FM radio advertisement cost?",
      answer:
        "FM radio advertising rates depend on the station, location, time slot, commercial duration and number of plays. Contact our team with your requirements to receive a customised media plan and estimated costs.",
    },
    {
      question: "Do you provide radio commercial production?",
      answer:
        "Yes. We manage radio commercial production, including concept development, scriptwriting, voice selection, studio recording, background music, sound effects and final audio mixing.",
    },
    {
      question: "Can you plan radio advertising campaigns across India?",
      answer:
        "Yes. We help brands plan campaigns across multiple Indian cities by identifying suitable radio stations, understanding regional audiences and coordinating media bookings.",
    },
    {
      question: "How do I choose the right FM radio station for advertising?",
      answer:
        "The right station depends on your target audience, campaign location, language, listening preferences and advertising budget. Our media planning team helps you identify suitable stations and advertising time slots.",
    },
  ],
};

export const radioCta: FinalCtaProps = {
  headline: headline("Let's get your brand [on air]."),
  intro: [
    "Your next radio campaign starts with a good conversation. Tell us about your brand, target audience and campaign objectives. Our team will help you explore the right creative approach, FM stations and media opportunities.",
    "Whether you are planning a local promotion in Delhi NCR or a wider radio advertising campaign across India, Creative Thinks Media is ready to help you take your message on air.",
  ],
  action: { label: "Let's plan your radio campaign", href: links.contact },
};
