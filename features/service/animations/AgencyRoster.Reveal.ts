"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * /services · 02 What an ad agency does: two rosters slapped onto the wall.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave; the paragraphs
 *     rise line by line from under their lines;
 *  2. the two roster notes are slapped onto the wall from opposite sides
 *     (a little squash as they hit), and a pin drops in to hold each;
 *  3. each note's typed label clacks on letter by letter, then its services
 *     are written in one by one, a marker stroke wiping left to right.
 *
 * Desktop: while you scroll past, the two notes drift at different speeds,
 * so the wall feels layered.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useAgencyRosterReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-roster="${name}"]`, scope);
      const header = headerParts(root);
      const body = root.querySelector<HTMLElement>('[data-roster="body"]');
      const slots = all("slot");
      const notes = all("note");
      const pins = all("pin");
      const desktop = window.matchMedia("(min-width: 1024px)").matches;

      const hidden = [header.label, header.heading, body, ...notes, ...pins].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      let stopWaiting = () => {};

      const build = contextSafe(() => {
        /* ---------------- header and paragraphs ---------------- */
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        if (body) {
          const paragraphs = Array.from(body.children) as HTMLElement[];
          const lines = paragraphs.flatMap((p) => {
            const s = SplitText.create(p, { type: "lines", mask: "lines", aria: "auto" });
            headSplits.push(s);
            return s.lines;
          });
          gsap.set(body, { autoAlpha: 1 });
          headTl.from(lines, { yPercent: 105, duration: 0.85, stagger: 0.07, ease: "power3.out" }, 0.4);
        }
        headTl.add(() => {
          settleHeader(header, headSplits);
          if (body) gsap.set(body, { clearProps: "opacity,visibility" });
        });

        if (!notes.length) return;

        /* ---------------- slap, pin, write: one note ---------------- */
        const slapUp = (tl: gsap.core.Timeline, i: number, at: number, splits: SplitText[]) => {
          const note = notes[i];
          const pin = pins[i];
          const [label] = all("label", note);
          const items = all("item", note);
          const side = i % 2 ? 1 : -1;

          // flung in from the side, it hits the wall, squashes and settles
          tl.fromTo(
            note,
            { autoAlpha: 0, x: side * 260, y: 40, rotation: side * 24, scale: 1.12 },
            { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: "power3.in" },
            at,
          )
            .to(note, { scaleX: 1.04, scaleY: 0.95, duration: 0.08, ease: "power1.out" }, at + 0.7)
            .to(note, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.1, 0.4)" }, at + 0.78);

          if (pin) {
            tl.fromTo(
              pin,
              { autoAlpha: 0, y: -90, scale: 2.2, rotation: -25 },
              { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.36, ease: "power3.in" },
              at + 0.72,
            )
              .to(pin, { scaleX: 1.25, scaleY: 0.75, duration: 0.07 }, at + 1.08)
              .to(pin, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }, at + 1.15);
          }

          if (label) {
            const s = SplitText.create(label, { type: "chars", aria: "auto" });
            splits.push(s);
            tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.028 }, at + 1.1);
          }

          // each service is written in, the marker stroke wiping left to right
          tl.fromTo(
            items,
            { clipPath: "inset(-10% 100% -10% 0%)" },
            { clipPath: "inset(-10% 0% -10% 0%)", duration: 0.5, stagger: 0.2, ease: "power2.inOut" },
            at + 1.35,
          );
        };

        const settle = (indexes: number[], splits: SplitText[]) => () => {
          splits.forEach((s) => s.revert());
          indexes.forEach((i) => {
            gsap.set(notes[i], { clearProps: "transform,opacity,visibility" });
            if (pins[i]) gsap.set(pins[i], { clearProps: "transform,opacity,visibility" });
            gsap.set(all("item", notes[i]), { clearProps: "clipPath" });
          });
        };

        if (desktop) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: slots[0] ?? root, start: "top 85%", once: true } });
          notes.forEach((_, i) => slapUp(tl, i, 0.2 + i * 0.35, splits));
          tl.add(settle(notes.map((_, i) => i), splits));

          // the two notes drift at their own speeds as you scroll past (on the slot, so it never fights the entrance)
          slots.forEach((slot, i) => {
            gsap.fromTo(
              slot,
              { y: i % 2 ? -18 : 26 },
              {
                y: i % 2 ? 22 : -24,
                ease: "none",
                scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.8 },
              },
            );
          });
        } else {
          notes.forEach((note, i) => {
            const splits: SplitText[] = [];
            const tl = gsap.timeline({ scrollTrigger: { trigger: slots[i] ?? note, start: "top 85%", once: true } });
            slapUp(tl, i, 0, splits);
            tl.add(settle([i], splits));
          });
        }
      });

      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => stopWaiting();
    },
    { scope: ref },
  );

  return ref;
}
