import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import type { Headline } from "@/features/about/components/SectionIntro";

/**
 * Figma pins and tapes every note by hand, but always in the same rhythm: a
 * cycle of four tilts, colours and small nudges, repeated across the row. The
 * sections pick each item's look from its index, so pages only pass copy.
 * Nudges are in Figma px for the 396 px (3 to a row) papers; 291 px papers
 * (4 to a row) scale them down.
 */
const pick = <T>(cycle: readonly T[], index: number) => cycle[index % cycle.length];

/** Index cards ("What we offer"): tilt, nudge from its slot, and the tape's tilt. */
const cardCycle = [
  { rotate: 0.8, x: -1, y: 4.9, tape: 3 },
  { rotate: -0.6, x: 1.1, y: 0, tape: -2 },
  { rotate: 0.5, x: -1.5, y: 3.8, tape: 2 },
  { rotate: -0.9, x: 2, y: -1, tape: -3 },
] as const;
export const cardLook = (index: number) => pick(cardCycle, index);

/** Sticky notes ("Why choose us"): paper, pin, tilt and nudge from its slot. */
const noteCycle: readonly { color: PaperColor; pin: PinColor; rotate: number; x: number; y: number }[] = [
  { color: "yellow", pin: "red", rotate: 1.5, x: -1.9, y: 6.9 },
  { color: "pink", pin: "navy", rotate: -1.2, x: 2, y: 0 },
  { color: "green", pin: "tan", rotate: 0.8, x: -1.5, y: 5.1 },
  { color: "blue", pin: "green", rotate: -1.6, x: 2, y: -1 },
];
export const noteLook = (index: number) => pick(noteCycle, index);

/** Paper tags (introduction): paper, tilt and a pixel or two of nudge. */
const tagCycle: readonly { color: PaperColor; rotate: number; x: number; y: number }[] = [
  { color: "card", rotate: 1.5, x: -0.6, y: 1.6 },
  { color: "yellow", rotate: -1, x: 0.4, y: -1.5 },
  { color: "pink", rotate: 0.5, x: -0.2, y: 0 },
  { color: "green", rotate: -1.5, x: 0.5, y: -1.8 },
];
export const tagLook = (index: number) => pick(tagCycle, index);

/** "Three ways into the [morning paper]." → a Headline with the bracketed words in red. */
export function headline(text: string): Headline {
  const match = /^(.*?)\[(.+?)\](.*)$/.exec(text);
  if (!match) return { before: text, highlight: "", after: "" };
  return { before: match[1], highlight: match[2], after: match[3] };
}
