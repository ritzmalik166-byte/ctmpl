import type { StaticImageData } from "next/image";
import { creativePlaygroundCopy, playgroundCases, type PlaygroundCase } from "./creativePlayground.constants";
// the campaign covers: paper-craft scenes made for the wheel (dummy artwork until the real campaign photos arrive)
import coverVedvan from "@/public/images/website/home/case-wheel/vedvan.webp";
import coverSikka from "@/public/images/website/home/case-wheel/sikka.webp";
import coverEldeco from "@/public/images/website/home/case-wheel/eldeco.webp";
import coverExotica from "@/public/images/website/home/case-wheel/exotica.webp";
import coverGhd from "@/public/images/website/home/case-wheel/ghd.webp";
import coverLumora from "@/public/images/website/home/case-wheel/lumora.webp";
import coverSplendor from "@/public/images/website/home/case-wheel/splendor.webp";
import coverSanskar from "@/public/images/website/home/case-wheel/sanskar.webp";

export const caseWheelCopy = {
  label: "Case file",
  heading: "Work worth pinning up.",
  tagline: "Creative campaigns, real impact.",
  intro: "A glimpse of our work with forward-thinking brands.",
  viewAll: creativePlaygroundCopy.viewAll,
  projectsHref: creativePlaygroundCopy.projectsHref,
  note: ["Let's create", "something remarkable together."],
  filtersLabel: "Filter projects",
  previous: "Previous project",
  next: "Next project",
  /** Shown over the photo when a card is hovered (or tapped, on touch screens). */
  workLabel: "Work",
  briefLabel: "Brief",
  /** Phones: under the wheel. */
  hint: "Swipe the wheel, tap a file to read it",
} as const;

export type CaseFilter = "all" | "branding" | "digital" | "web";

/** The tabs over the wheel (the icon for each is drawn in CaseWheel.Filters). */
export const caseFilters: { id: CaseFilter; label: string }[] = [
  { id: "all", label: "All projects" },
  { id: "branding", label: "Branding" },
  { id: "digital", label: "Digital" },
  { id: "web", label: "Websites" },
];

export type WheelCase = PlaygroundCase & { photo: StaticImageData; tags: CaseFilter[] };

const PHOTOS: Record<string, StaticImageData> = {
  VedVan: coverVedvan,
  Sikka: coverSikka,
  Eldeco: coverEldeco,
  Exotica: coverExotica,
  "GHD Infra": coverGhd,
  Lumora: coverLumora,
  Splendor: coverSplendor,
  "Sanskar Realty": coverSanskar,
};

/** Which tabs a case shows under, read off the work typed on its case file. */
function tagsOf(services: string): CaseFilter[] {
  const tags: CaseFilter[] = [];
  if (/creative/i.test(services)) tags.push("branding");
  if (/digital/i.test(services)) tags.push("digital");
  if (/website/i.test(services)) tags.push("web");
  return tags;
}

/** The creative playground's case files, each with its cover for the wheel and the tabs it's filed under. */
export const wheelCases: WheelCase[] = playgroundCases.map((c) => ({ ...c, photo: PHOTOS[c.client] ?? c.cover, tags: tagsOf(c.file.services) }));

/** The fewest cards on the wheel (a short filtered list is laid round it more than once, so the ring stays full). */
export const MIN_SLOTS = 7;

/** The paper colours of the folders behind the cards, in turn. */
export const folderColors = ["#d9b77e", "#e3c590", "#cfa56b", "#e0bd86"] as const;
