"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Marker / pen writing: wiped on left to right. */
const HIDDEN_WRITING = "inset(-25% 100% -25% 0%)";
const SHOWN_WRITING = "inset(-25% -2% -25% 0%)";

/**
 * Service floor · 02 Introduction, played once as each column scrolls into view:
 *
 * Left column
 *  1. the label rises and its little red paper plane flies in and lands;
 *  2. the headline's words rise from under their lines in a wave, then the
 *     red phrase gives a little hop, as if underlined with a flourish;
 *  3. the tape slaps onto the wall and the quote card swings down from it,
 *     settling like paper on a pivot;
 *  4. the author's name is typed out letter by letter (it's a typewriter
 *     label), then the quote is written on, line after line.
 *
 * Right column
 *  5. the paragraphs rise line by line from under a mask;
 *  6. the paper tags are tossed onto the wall one after another, each landing
 *     with a little bounce.
 *
 * Elements are found by `data-intro` inside the returned ref. Waits for fonts
 * (text is split into lines) and the welcome gateway; every split is undone
 * and every style cleared once it has played, so the section behaves exactly
 * as before afterwards. With reduced motion everything is simply there.
 */
export function useIntroReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-intro="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-intro="${name}"]`, root);

      const left = one("left");
      const right = one("right");
      const label = one("label");
      const heading = one("heading");
      const card = one("card");
      const tape = one("tape");
      const author = one("author");
      const quote = one("quote");
      const paragraphs = all("paragraph");
      const tags = all("tag");

      const present = <E>(list: (E | null)[]) => list.filter((el): el is E => el !== null);

      // hidden until seen (set before the first paint, so nothing flashes)
      const hidden = present([label, heading, card, tape, ...paragraphs, ...tags]);
      if (hidden.length) gsap.set(hidden, { autoAlpha: 0 });

      let stopWaiting = () => {};
      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const split = (el: HTMLElement, vars: SplitText.Vars) => {
          const s = SplitText.create(el, { aria: "auto", ...vars });
          splits.push(s);
          return s;
        };

        /* ---------------- left column: label, headline, quote card ---------------- */
        if (left) {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: left, start: "top 80%", once: true },
            defaults: { ease: "power3.out" },
          });

          if (label) {
            tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0);
            const plane = label.querySelector("img");
            if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, { trigger: left, start: "top 80%", once: true });
          }

          let at = 0.15;
          if (heading) {
            const { words } = split(heading, { type: "lines,words", mask: "lines" });
            const highlight = words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
            gsap.set(heading, { autoAlpha: 1 });
            tl.from(words, { yPercent: 115, rotation: 4, duration: 0.9, stagger: 0.04 }, at);
            at += words.length * 0.04 + 0.45;
            if (highlight.length) {
              tl.to(highlight, { y: -7, scale: 1.06, duration: 0.22, ease: "power2.out", stagger: 0.05 }, at).to(
                highlight,
                { y: 0, scale: 1, duration: 0.6, ease: "bounce.out", stagger: 0.05 },
                at + 0.22,
              );
            }
          }

          if (card) {
            const drop = 0.75;
            if (tape) {
              tl.fromTo(
                tape,
                { autoAlpha: 0, scale: 1.6, y: -18 },
                { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.5)" },
                drop,
              );
            }
            // the card hangs from the tape at its top and swings to rest
            tl.fromTo(
              card,
              { autoAlpha: 0, y: -40, rotation: -16, transformOrigin: "50% 0%" },
              { autoAlpha: 1, y: 0, rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.4)" },
              drop + 0.2,
            );

            let write = drop + 0.75;
            if (author) {
              const { chars } = split(author, { type: "chars" });
              tl.from(chars, { autoAlpha: 0, duration: 0.01, stagger: 0.05, ease: "none" }, write);
              write += chars.length * 0.05 + 0.15;
            }
            if (quote) {
              const { lines } = split(quote, { type: "lines" });
              lines.forEach((line, i) => {
                tl.fromTo(line, { clipPath: HIDDEN_WRITING }, { clipPath: SHOWN_WRITING, duration: 0.75, ease: "power1.inOut" }, write + i * 0.6);
              });
            }
          }

          tl.add(() => undoSplits(splits, [heading, author, quote]));
          const settled = present([label, card, tape]);
          if (settled.length) tl.set(settled, { clearProps: "transform,opacity,visibility" });
        }

        /* ---------------- right column: paragraphs, then the paper tags ---------------- */
        if (right) {
          const rightSplits: SplitText[] = [];
          const tl = gsap.timeline({
            scrollTrigger: { trigger: right, start: "top 82%", once: true },
            defaults: { ease: "power3.out" },
          });

          let at = 0.1;
          paragraphs.forEach((p) => {
            const s = SplitText.create(p, { type: "lines", mask: "lines", aria: "auto" });
            rightSplits.push(s);
            gsap.set(p, { autoAlpha: 1 });
            tl.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.09 }, at);
            at += s.lines.length * 0.09 + 0.2;
          });

          if (tags.length) {
            // tossed in from above, alternating sides, spinning a little, then a bounce on landing
            tl.fromTo(
              tags,
              {
                autoAlpha: 0,
                y: -60,
                x: (i) => (i % 2 ? 40 : -40),
                rotation: (i) => [-22, 18, -14, 24][i % 4],
                scale: 1.25,
              },
              { autoAlpha: 1, y: 0, x: 0, rotation: 0, scale: 1, duration: 0.75, ease: "back.out(2)", stagger: 0.12 },
              Math.max(0.4, at - 0.3),
            );
          }

          tl.add(() => undoSplits(rightSplits, paragraphs));
          if (tags.length) tl.set(tags, { clearProps: "transform,opacity,visibility" });
        }
      });

      // fonts first (text splits into lines), then wait for the gateway
      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => stopWaiting();
    },
    { scope: ref },
  );

  return ref;
}

/** Puts the split text back as it was, so lines reflow freely on resize. */
function undoSplits(splits: SplitText[], blocks: (HTMLElement | null)[]) {
  splits.forEach((s) => s.revert());
  blocks.forEach((el) => el && gsap.set(el, { clearProps: "opacity,visibility" }));
}
