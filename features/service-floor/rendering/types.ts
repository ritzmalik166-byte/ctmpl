import type { StaticImageData } from "next/image";
import type { FloorSlug } from "../constants/floors";
import type { Action, Headline } from "../types";

/** 01 · Page hero of the 3D rendering floor: one intro paragraph, two buttons, the render-desk picture. */
export type RenderingHeroProps = {
  floor: FloorSlug;
  headline: Headline;
  intro: string;
  actions: { primary: Action; secondary: Action };
};

/** A picture for a card or the polaroid; until it is exported from Figma the slot shows plain paper. */
export type Illustration = { image?: StaticImageData; alt: string };

/** One service card: "01 · Architecture", title, text, "Ideal for" chips and its illustration. */
export type RenderingService = {
  label: string;
  title: string;
  text: string;
  idealFor: readonly string[];
  illustration: Illustration;
};

/** 03 · Our services: a 2 + 1 row, a row of three and a wide closing card (six services, in that order). */
export type RenderingServicesProps = {
  eyebrow: string;
  headline: Headline;
  lead: string;
  items: readonly [RenderingService, RenderingService, RenderingService, RenderingService, RenderingService, RenderingService];
};

/** 05 · Real estate marketing: copy beside a pinned polaroid, then a strip of numbered uses. */
export type RenderingMarketingProps = {
  eyebrow: string;
  headline: Headline;
  paragraphs: readonly string[];
  polaroid: Illustration & { caption: string };
  usesHeading: string;
  uses: readonly string[];
};
