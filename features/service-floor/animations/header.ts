"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** The parts of a <SectionHeader> (found by `data-head` inside `root`). */
export function headerParts(root: HTMLElement) {
  const q = (name: string) => root.querySelector<HTMLElement>(`[data-head="${name}"]`);
  return { label: q("label"), heading: q("heading"), lead: q("lead") };
}

/**
 * A section header's entrance, added to `tl` from `at`: the label rises and
 * its little red paper plane flies in; the headline's words rise from under
 * their lines in a wave and the red phrase gives a hop; the lead note rises
 * line by line. Splits are pushed to `splits` (revert them when done).
 * Returns the time the headline has finished.
 */
export function revealHeader(
  tl: gsap.core.Timeline,
  parts: ReturnType<typeof headerParts>,
  scrollTrigger: ScrollTrigger.Vars,
  splits: SplitText[],
  at = 0,
) {
  const { label, heading, lead } = parts;

  if (label) {
    tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8, ease: "power3.out" }, at);
    const plane = label.querySelector("img");
    if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, scrollTrigger);
  }

  let end = at + 0.6;
  if (heading) {
    const s = SplitText.create(heading, { type: "lines,words", mask: "lines", aria: "auto" });
    splits.push(s);
    const highlight = s.words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
    gsap.set(heading, { autoAlpha: 1 });
    const start = at + 0.15;
    tl.from(s.words, { yPercent: 115, rotation: 4, duration: 0.9, stagger: 0.04, ease: "power3.out" }, start);
    end = start + s.words.length * 0.04 + 0.45;
    if (highlight.length) {
      tl.to(highlight, { y: -7, scale: 1.06, duration: 0.22, ease: "power2.out", stagger: 0.05 }, end).to(
        highlight,
        { y: 0, scale: 1, duration: 0.6, ease: "bounce.out", stagger: 0.05 },
        end + 0.22,
      );
    }
  }

  if (lead) {
    const s = SplitText.create(lead, { type: "lines", mask: "lines", aria: "auto" });
    splits.push(s);
    gsap.set(lead, { autoAlpha: 1 });
    tl.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.09, ease: "power3.out" }, at + 0.45);
  }

  return end;
}

/** Puts split text back as it was and clears the header's styles. */
export function settleHeader(parts: ReturnType<typeof headerParts>, splits: SplitText[]) {
  splits.forEach((s) => s.revert());
  const els = [parts.label, parts.heading, parts.lead].filter((el): el is HTMLElement => el !== null);
  gsap.set(els, { clearProps: "transform,opacity,visibility" });
}
