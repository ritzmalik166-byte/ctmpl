import type { ButtonVariant } from "@/components/ui/ButtonLink";

export const heroActions: ReadonlyArray<{
  label: string;
  href: string;
  variant: ButtonVariant;
}> = [
  { label: "Take the office tour", href: "#who-we-are", variant: "soft" },
  { label: "See our work", href: "#creative-playground", variant: "brand" },
];

/** The headline (the page's H1), one entry per line; the accent line is set in brand red. */
export const heroHeadline: ReadonlyArray<{ text: string; accent?: boolean }> = [
  { text: "Advertising and" },
  { text: "Creative Agency", accent: true },
  { text: "in Delhi NCR" },
];

/**
 * Positions of the scene layers, as % of the 1440×809 Figma frame.
 * Keeping them as percentages lets the whole scene scale as one picture.
 */
export const heroScene = {
  /** 80×80 box centred on the clock face in the background (647.5, 135.5) */
  clock: { left: "42.188%", top: "11.805%", width: "5.556%" },
  clockLabelPatch: { left: "44.236%", top: "18.665%", width: "1.389%", height: "0.865%" },
  clockLabel: { left: "45.069%", top: "18.665%" },
  /** the reception (woman, desk and receptionist, man): 904 px wide, the woman's feet on the floor where they were */
  reception: { left: "31.4%", top: "21.26%", width: "62.8%" },
} as const;
