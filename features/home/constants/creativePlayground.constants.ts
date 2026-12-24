import type { StaticImageData } from "next/image";
// the main clients' logos (public/images/website/main-clients, with their empty margins trimmed off so they fill the labels)
import logoVedvan from "@/public/images/website/main-clients/trimmed/vedvan-new-logo.webp";
import logoSikka from "@/public/images/website/main-clients/trimmed/sikka.webp";
import logoEldeco from "@/public/images/website/main-clients/trimmed/eldeco-logo.webp";
import logoExotica from "@/public/images/website/main-clients/trimmed/exotica-logo.webp";
import logoGhdInfra from "@/public/images/website/main-clients/trimmed/ghd-infra.webp";
import logoLumora from "@/public/images/website/main-clients/trimmed/lumora-estates.webp";
import logoOnyx from "@/public/images/website/main-clients/trimmed/onyx-splendor.webp";
import logoSanskar from "@/public/images/website/main-clients/trimmed/sanskaar.webp";
// the latest campaign creatives (public/images/website/case-files-clients, 4:3, resized to 960 x 720)
import caseVedvan from "@/public/images/website/home/creative-playground/creatives/case-files/vedvan.webp";
import caseSikka from "@/public/images/website/home/creative-playground/creatives/case-files/sikka.webp";
import caseEldeco from "@/public/images/website/home/creative-playground/creatives/case-files/eldeco.webp";
import caseSanskar from "@/public/images/website/home/creative-playground/creatives/case-files/sanskar.webp";
import caseExotica from "@/public/images/website/home/creative-playground/creatives/case-files/exotica.webp";
import caseGhdInfra from "@/public/images/website/home/creative-playground/creatives/case-files/ghd-infra.webp";
import caseLumora from "@/public/images/website/home/creative-playground/creatives/case-files/lumora.webp";
import caseOnyx from "@/public/images/website/home/creative-playground/creatives/case-files/onyx.webp";

export const creativePlaygroundCopy = {
  label: "Our creative playground",
  heading: "Every campaign gets its own case file.",
  intro: "Every campaign has a story worth sharing. From the first idea and creative planning to execution and final results, each project reflects the thinking, effort and collaboration behind the work. Take a look at the stories behind some of our favourite projects.",
  /** The note shown over the almirah as it scrolls into view, until a drawer has been opened. */
  almirahHint: "Click a drawer to open its case file",
  /** The desk's sliding drawers. */
  deskRail: "More case files: drag to browse",
  /** The note on the desk (and over the phones' strip) until one of its drawers has been opened. */
  deskHint: "Pull a drawer to open its file",
  stripHint: "Tap a drawer to open its file",
  caseFileTab: "Case File",
  /** Phones: under the case file you flip through. */
  swipeHint: "Tap or swipe the file to turn the page",
  viewAll: "View all projects",
  /** Where "View all projects" goes: the portfolio page. */
  projectsHref: "/portfolio",
  previous: "Previous project",
  next: "Next project",
} as const;

export type PlaygroundCase = {
  /** The client's name (and its drawer's label, for screen readers). */
  client: string;
  /** Its logo, on its drawer's label holder. */
  logo: StaticImageData;
  /** The campaign photo clipped in the case file. */
  cover: StaticImageData;
  /** What is typed on the case file's sheet. */
  file: { client: string; campaign: string; services: string; brief: string };
  /** The work itself, shown on the file's left page (a client without any yet shows its campaign artwork). */
  creative: Creative;
};

/** One piece of a client's work: a picture (a page of the site we made, say) or a video, with what it is. */
export type Creative =
  | { kind: "image"; src: StaticImageData; label: string }
  | { kind: "video"; src: string; poster: StaticImageData; label: string };

const artwork = (src: StaticImageData): Creative => ({ kind: "image", src, label: "Campaign" });

/** Every main client's case file (the clients page's hero shows them all, by their place here; the creative playground leaves out Sikka). */
export const clientCases: PlaygroundCase[] = [
  { client: "Eldeco", logo: logoEldeco, cover: caseEldeco, creative: artwork(caseEldeco), file: { client: "Eldeco", campaign: "Digital Growth", services: "Digital Marketing", brief: "A digital-first approach designed to strengthen Eldeco's online presence. Through strategic marketing and consistent brand communication, we bring the brand closer to its audience." } },
  { client: "VedVan", logo: logoVedvan, cover: caseVedvan, creative: artwork(caseVedvan), file: { client: "VedVan", campaign: "Elemental Living", services: "Creative Services, Website Design & Development", brief: "A digital experience inspired by VedVan's vision of elemental living. From creative brand communication to a thoughtfully designed website, every detail brings the brand's identity to life." } },
  { client: "Splendor", logo: logoOnyx, cover: caseOnyx, creative: artwork(caseOnyx), file: { client: "Splendor", campaign: "Creative Presence", services: "Creative & Digital Marketing", brief: "A creative approach that gives Splendor a distinctive digital presence. From engaging visual communication to strategic digital marketing, every touchpoint is designed to make the brand stand out." } },
  { client: "Sanskar Realty", logo: logoSanskar, cover: caseSanskar, creative: artwork(caseSanskar), file: { client: "Sanskar Realty", campaign: "Building Digital Connections", services: "Creative Services, Website Design & Development", brief: "A cohesive brand experience created for Sanskar Realty. From impactful creative communication to a user-friendly website, we bring the brand's identity together through design and digital experiences." } },
  { client: "Exotica", logo: logoExotica, cover: caseExotica, creative: artwork(caseExotica), file: { client: "Exotica", campaign: "Creating Space for Identity", services: "Creative Services & Digital Marketing", brief: "A distinctive creative direction that brings Exotica's brand personality to life. Through thoughtful design and digital marketing, we create meaningful connections and a memorable brand presence." } },
  { client: "GHD Infra", logo: logoGhdInfra, cover: caseGhdInfra, creative: artwork(caseGhdInfra), file: { client: "GHD Infra", campaign: "Building Brand Presence", services: "Creative Services & Digital Marketing", brief: "A creative and digital approach that builds a stronger brand presence for GHD Infra. From compelling visual communication to strategic digital marketing, every interaction helps shape a consistent brand experience." } },
  { client: "Lumora", logo: logoLumora, cover: caseLumora, creative: artwork(caseLumora), file: { client: "Lumora", campaign: "Digital Experiences", services: "Creative Services, Website Design & Development", brief: "A cohesive brand experience designed to bring Lumora's vision to life. From thoughtful creative communication to a visually engaging, user-friendly website, every detail reflects the brand's identity across digital touchpoints." } },
  { client: "Sikka", logo: logoSikka, cover: caseSikka, creative: artwork(caseSikka), file: { client: "Sikka", campaign: "A Creative Identity", services: "Creative Services", brief: "A creative approach that gives Sikka a distinctive brand presence. Through thoughtful design and engaging visual communication, we bring consistency and character to every brand touchpoint." } },
];

/**
 * The creative playground's case files. The first four are in the cabinet, top
 * drawer first (see CABINET_CASES); the rest are in the drawers sliding along
 * the desk's channel (see DESK_CASES). Phones and tablets have no cabinet, so
 * their strip of drawers has them all (see STRIP_CASES).
 */
export const playgroundCases: PlaygroundCase[] = clientCases.filter((c) => c.client !== "Sikka");

/** Which files are in the cabinet (its four drawers, top to bottom: Eldeco, VedVan, Onyx by Splendor, Sanskar Realty) and which slide along the desk (in order). */
export const CABINET_CASES = [0, 1, 2, 3] as const;
export const DESK_CASES = playgroundCases.map((_, i) => i).slice(CABINET_CASES.length);
/** Phones and tablets: every file, the cabinet's first. */
export const STRIP_CASES = playgroundCases.map((_, i) => i);

/** Labels typed on every case-file sheet. */
export const caseFileLabels = { title: "Case file", client: "Client", campaign: "Campaign", services: "Work", brief: "Brief" } as const;

/** The drawer that stands open when the section loads. */
export const INITIAL_CASE = 0;

/** Cabinet drawers (top of each, in px of the 1440 frame), top to bottom. */
export const cabinetDrawerTops = [552, 683, 813, 943] as const;

/** The coloured file tabs standing up out of the open drawer: left edge, width and colour (left to right). */
export const cabinetTabs = [
  { left: 133, width: 62, color: "#e8c98e" },
  { left: 202, width: 62, color: "#f3eee3" },
  { left: 270, width: 62, color: "#e9b8a6" },
  { left: 339, width: 61, color: "#bfe0d6" },
] as const;

/** The photo print clipped on the left board of the case file (px of the 670 × 413 file): its white border, and the 4:3 photo inside it. */
export const caseFilePrint = { left: 36, top: 60, width: 272, height: 262, rotate: -2.5 } as const;
export const caseFilePhoto = { inset: 11, height: 187.5 } as const;
/** The docket on the right board of the case file (px of the file artwork). */
export const caseFileSheet = { left: 357, top: 56, width: 283, height: 332 } as const;
/** The APPROVED stamp, on the left board's pocket under the print (px of the file; the docket on the right stays clear for the writing). */
export const caseFileStamp = { left: 150, top: 318, width: 158, height: 64.7 } as const;
