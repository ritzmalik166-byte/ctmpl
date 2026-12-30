import type { StaticImageData } from "next/image";
import type { Headline } from "../components/SectionIntro";
import ritesh from "@/public/founders/ritesh-malik.jpg";
import satvinder from "@/public/founders/satvinder-kaur.jpg";
import nishi from "@/public/founders/nishi-malik.jpg";

export type Leader = {
  /** "01" */
  number: string;
  kicker: string;
  name: string;
  /** A small line above the name ("Known to everyone as Ritz"). */
  aka?: string;
  role: string;
  /** The story's headline: before *highlight* after. */
  headline: Headline;
  photo: StaticImageData;
  /** object-position for the press photo, so the face stays in frame. */
  focus: string;
  alt: string;
  caption: string;
  /** The story, paragraph by paragraph. */
  paragraphs: string[];
  /** A phrase in the story that gets ringed in red marker: keep it short, as it stays on one line (a long one leaves a gap at the end of the line above on phones). */
  circled: string;
  /** The pull quote: a belief taken from the story itself. */
  quote?: string;
  /** Short facts for the story's side box (the third story has these in place of a quote). */
  facts?: { label: string; value: string }[];
};

/** The leadership's front page (About us): masthead, ticker, two lead stories and one below the fold. */
export const foundersContent = {
  eyebrow: "The people behind the paper",
  headline: { before: "The People Behind ", highlight: "Our Journey", after: "." } satisfies Headline,
  intro: "Every agency has a story. Ours started in August 2008 with two founders and a promise to do the best work or nothing at all, and it runs every day on the team that keeps that promise.",
  masthead: {
    title: "The CTM Times",
    left: "Vol. XVIII · Leadership Edition",
    right: "Price: one good idea",
    dateline: "Est. 16 August 2008 · Noida, Delhi NCR",
  },
  ticker: ["2000+ happy clients", "1800+ projects done", "1000+ events organised", "18 years of best or nothing"],
  /** The two lead stories, side by side above the fold. */
  founders: [
    {
      number: "01",
      kicker: "Founder’s story",
      name: "Ritesh Malik",
      aka: "Known to everyone as Ritz",
      role: "Founder & Promoter, Ritz Media World & Creative Thinks Media",
      headline: { before: "The Visionary ", highlight: "Behind the Wheel", after: "" },
      photo: ritesh,
      focus: "50% 22%",
      alt: "Ritesh Malik, founder of Ritz Media World and Creative Thinks Media, in a white jacket",
      caption: "Fig. 01 · Ritesh “Ritz” Malik, founder since 2008",
      paragraphs: [
        "Ritesh Malik founded Ritz Media World in August 2008 with a simple belief: brands deserve ideas built on insight, not assumption.",
        "For 18 years he has shaped the agency’s vision and creative direction, growing it into a full-service creative, digital and media partner. He also founded Creative Thinks Media.",
        "He believes brands win through clear, authentic storytelling.",
      ],
      circled: "18 years",
      quote: "Brands deserve ideas built on insight, not assumption.",
    },
    {
      number: "02",
      kicker: "Co-founder’s story",
      name: "Satvinder Kaur",
      role: "Co-Founder, Ritz Media World",
      headline: { before: "The Strength ", highlight: "Behind the Studio", after: "" },
      photo: satvinder,
      focus: "55% 40%",
      alt: "Satvinder Kaur, co-founder of Ritz Media World, working on a laptop at her desk",
      caption: "Fig. 02 · Satvinder Kaur, co-founder",
      paragraphs: [
        "Satvinder Kaur has co-led Ritz Media World since its earliest days, building it into a place where people do their best work.",
        "For 18 years she has looked after the agency’s people, its clients and its day-to-day running, making sure every promise becomes delivered work.",
        "She believes great work is built on trust, care and consistency.",
      ],
      circled: "delivered",
      quote: "Great work is built on trust, care and consistency.",
    },
  ] satisfies Leader[],
  /** The third story, below the fold, with a small column-width photo. */
  leadershipDesk: {
    number: "03",
    kicker: "From the leadership desk",
    name: "Nishi Malik",
    role: "Chief Operating Officer, Ritz Media World & Creative Thinks Media Pvt. Ltd.",
    headline: { before: "The Engine ", highlight: "Behind the Operations", after: "" },
    photo: nishi,
    focus: "50% 35%",
    alt: "Nishi Malik, Chief Operating Officer of Ritz Media World and Creative Thinks Media",
    caption: "Fig. 03 · Nishi Malik, COO",
    paragraphs: [
      "Nishi Malik is an experienced operations leader with a strong background in creative services, influencer marketing, celebrity endorsements and administrative management.",
      "As Chief Operating Officer, she oversees all the backend operational functions that support creative, media and campaign execution.",
      "Her expertise includes streamlining processes, managing high-value celebrity and influencer collaborations, ensuring smooth coordination between creative teams and clients, and enabling efficient administrative operations.",
      "With over 25 years of experience across telecommunications, publishing and media, she focuses on building robust systems, improving delivery quality and ensuring seamless support across the organisation.",
    ],
    circled: "over 25 years",
    facts: [
      { label: "Experience", value: "25+ years" },
      { label: "Industries", value: "Telecom · Publishing · Media" },
      { label: "Runs", value: "Backend operations for creative, media & campaigns" },
      { label: "Manages", value: "Celebrity & influencer collaborations" },
    ],
  } satisfies Leader,
} as const;
