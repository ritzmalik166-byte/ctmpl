import type { StaticImageData } from "next/image";
import type { Headline } from "@/features/about/components/SectionIntro";
import type { FloorSlug } from "./constants/floors";

/**
 * Props of the service-floor sections (Figma "Service · Print · Desktop"
 * 314:5 and its six sister frames). Every service page passes its own data
 * to the same sections; each page picks only the sections it needs.
 */

export type { Headline };

/** A button: its label and where it goes. */
export type Action = { label: string; href: string };

/** 01 · Page hero: copy on the left, the floor's paper-craft scene on the right. */
export type HeroProps = {
  /** Which floor this is (breadcrumb, label). */
  floor: FloorSlug;
  headline: Headline;
  /** Figma uses 58 / 61 px on the shorter headlines and 56 / 59 on the longer ones. */
  headlineSize?: "lg" | "md";
  /** A bold line under the headline. */
  tagline?: string;
  /** One paragraph, or several. */
  intro: string | readonly string[];
  /** The two buttons (default: "Start a project" → contact, "All services" → services). */
  actions?: { primary?: Action; secondary?: Action };
  scene: {
    image: StaticImageData;
    alt: string;
    /** The panel's left edge in the 1237 px content column, and its size (Figma px, desktop). */
    x: number;
    width: number;
    height: number;
    /** Breathing room (px) between the panel's white border and a cut-out picture; the picture is then fitted whole (contain). */
    padding?: number;
  };
  /** The pinned caption under the scene ("Floor 01 · The print desk"); `width` is its paper's least width (the paper grows to fit the text). */
  caption: { text: string; width: number };
};

/** 02 · Introduction: headline (and an optional quote card) beside paragraphs and paper tags. */
export type IntroProps = {
  eyebrow: string;
  headline: Headline;
  quote?: { author: string; text: string };
  paragraphs: readonly string[];
  /** Paper tags under the paragraphs. `width` is the tag's Figma width (it is sized by eye in Figma). */
  tags?: readonly { label: string; width?: number }[];
  /** The section's Figma height (desktop). */
  height?: number;
};

/** 03 · What we offer: index cards taped to the wall. */
export type OfferProps = {
  eyebrow?: string;
  headline: Headline;
  /** The note at the top right (omit and the headline gets the full width). */
  lead?: string;
  /** "letters" marks the cards A, B, C…; "numbers" marks them 01, 02, 03… */
  markers?: "letters" | "numbers";
  /** Cards to a row on desktop: 3 (396 px cards) or 4 (291 px cards). */
  columns?: 3 | 4;
  items: readonly { title: string; text: string }[];
  height?: number;
};

/** 04 · Why choose us: sticky notes pinned to the wall. */
export type ReasonsProps = {
  eyebrow: string;
  headline: Headline;
  lead?: string;
  /** Notes to a row on desktop: 3 (396 px) or 4 (291 px). */
  columns?: 3 | 4;
  items: readonly { title: string; text: string }[];
  height?: number;
};

/** 05 · Advertising rates: headline, a button and a sticky note, beside paragraphs. */
export type RatesProps = {
  eyebrow: string;
  headline: Headline;
  paragraphs: readonly string[];
  action: { label: string; href: string };
  note: string;
};

/** FAQ: questions on paper strips; one open at a time. */
export type FaqProps = {
  eyebrow?: string;
  headline: Headline;
  intro?: string;
  items: readonly { question: string; answer: string }[];
  height?: number;
};

/** Other floors: the lift's directory board, this floor lit. */
export type ElevatorProps = {
  current: FloorSlug;
  eyebrow?: string;
  headline?: Headline;
};

/** The closing meeting-room CTA (features/service MeetingRoom.Section), with this floor's copy. */
export type FinalCtaProps = {
  headline: Headline;
  intro: string | readonly string[];
  /** The card's first button (default "Book the meeting room"). */
  action?: Action;
  /** The card's second button (default "WhatsApp us"). */
  secondaryAction?: Action & { external?: boolean };
};
