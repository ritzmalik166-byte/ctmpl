"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** A strip being fed out: wiped on from its left edge. */
const UNFED = "inset(0% 100% 0% 0% round 6px)";
const FED = "inset(0% 0% 0% 0% round 6px)";

/**
 * Service floor · FAQ entrance, once, as the section scrolls into view.
 *
 * Left column
 *  - the label rises and its paper plane flies in; the headline's words drop
 *    in letter-scrambled, settling into the real words like a split-flap
 *    board; the help line rises line by line;
 *  - big paper question marks pop onto the wall behind, then float there,
 *    drifting at their own pace and at different depths as you scroll.
 *
 * Right column: the questions come off the typewriter, one strip after another
 *  - each strip is fed out from its left edge, with a little curl that
 *    flattens as it lands;
 *  - its number is typed, then the question is typed out letter by letter;
 *  - the round toggle rolls in along the strip and comes to rest;
 *  - the open answer is inked in word by word (see `inkIn`).
 *
 * Opening a question later plays its own animation (Faq.List). Waits for
 * fonts and the welcome gateway; splits are undone and styles cleared once
 * played. With reduced motion everything is simply there.
 */
export function useFaqReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string, scope: ParentNode = root) => scope.querySelector<HTMLElement>(`[data-faq="${name}"]`);
      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-faq="${name}"]`, scope);

      const left = one("left");
      const label = one("label");
      const heading = one("heading");
      const intro = one("intro");
      const marks = all("mark").filter((m) => m.getClientRects().length > 0);
      const list = one("list");
      const strips = all("strip");

      const hidden = [label, heading, intro, ...marks, ...strips].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      let stopWaiting = () => {};
      const build = contextSafe(() => {
        /* ---------------- left: label, scrambled headline, help line ---------------- */
        if (left) {
          const splits: SplitText[] = [];
          const trigger = { trigger: left, start: "top 80%", once: true };
          const tl = gsap.timeline({ scrollTrigger: trigger, defaults: { ease: "power3.out" } });

          if (label) {
            tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0);
            const plane = label.querySelector("img");
            if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, trigger);
          }

          if (heading) {
            const s = SplitText.create(heading, { type: "words,chars", aria: "auto" });
            splits.push(s);
            gsap.set(heading, { autoAlpha: 1 });
            s.words.forEach((word, w) => tl.add(flapWord(word as HTMLElement), 0.15 + w * 0.07));
          }

          if (intro) {
            const s = SplitText.create(intro, { type: "lines", mask: "lines", aria: "auto" });
            splits.push(s);
            gsap.set(intro, { autoAlpha: 1 });
            tl.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.09 }, 0.7);
          }

          if (marks.length) {
            tl.fromTo(
              marks,
              { autoAlpha: 0, scale: 0, rotation: (i) => [-50, 40, -30][i % 3] },
              { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.2, ease: "elastic.out(1, 0.5)", stagger: 0.15 },
              0.5,
            );
          }

          tl.add(() => {
            splits.forEach((x) => x.revert());
            gsap.set([label, heading, intro].filter(Boolean), { clearProps: "transform,opacity,visibility" });
            gsap.set(marks, { clearProps: "scale" });
            marks.forEach(float);
          });

          // the marks sit at different depths: they drift at different speeds as you scroll
          marks.forEach((mark, i) => {
            const depth = [70, 40, 110][i % 3];
            gsap.fromTo(
              mark.parentElement ?? mark,
              { y: depth },
              { y: -depth, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 1 } },
            );
          });
        }

        /* ---------------- right: the strips come off the typewriter ---------------- */
        if (list && strips.length) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: "top 80%", once: true } });

          strips.forEach((strip, i) => {
            const at = 0.2 + i * 0.28;
            const number = one("number", strip);
            const question = one("question", strip);
            const toggle = one("toggle", strip);
            const answer = one("answer", strip);
            const isOpen = strip.querySelector('[aria-expanded="true"]') !== null;

            tl.set(strip, { autoAlpha: 1, transformPerspective: 1000, transformOrigin: "0% 50%" }, at)
              .fromTo(strip, { clipPath: UNFED }, { clipPath: FED, duration: 0.75, ease: "power3.inOut" }, at)
              .fromTo(strip, { rotationY: -24, x: -24 }, { rotationY: 0, x: 0, duration: 0.95, ease: "power3.out" }, at);

            if (number) {
              const s = SplitText.create(number, { type: "chars", aria: "auto" });
              splits.push(s);
              tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.09, ease: "none" }, at + 0.3);
            }
            if (question) {
              const s = SplitText.create(question, { type: "words,chars", aria: "auto" });
              splits.push(s);
              const each = Math.min(0.022, 0.9 / s.chars.length);
              tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: each, ease: "none" }, at + 0.42);
              // the last letters land with a tiny hop, like a key strike
              tl.from(s.chars, { y: -4, duration: 0.18, stagger: each, ease: "power2.out" }, at + 0.42);
            }
            if (toggle) {
              tl.fromTo(
                toggle,
                { autoAlpha: 0, x: -120, rotation: -360 },
                { autoAlpha: 1, x: 0, rotation: 0, duration: 0.9, ease: "back.out(1.6)" },
                at + 0.45,
              );
            }
            if (answer && isOpen) {
              tl.add(inkIn(answer), at + 0.9);
            }
          });

          tl.add(() => {
            splits.forEach((s) => s.revert());
            gsap.set(strips, { clearProps: "transform,clipPath,opacity,visibility" });
            gsap.set(all("toggle", list), { clearProps: "transform,opacity,visibility" });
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

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ?!#&%";

/**
 * A word drops in with its letters scrambled, each settling on its real
 * letter a moment after the one before it, like a split-flap board.
 */
function flapWord(word: HTMLElement) {
  const chars = gsap.utils.toArray<HTMLElement>(word.children.length ? word.children : [word]);
  const real = chars.map((c) => c.textContent ?? "");
  // each letter keeps its own width while it flips, so the line never jitters
  chars.forEach((c) => {
    c.style.width = `${c.getBoundingClientRect().width}px`;
    c.style.textAlign = "center";
  });
  const tl = gsap.timeline();
  tl.from(word, { yPercent: -60, autoAlpha: 0, rotationX: -80, transformOrigin: "50% 0%", duration: 0.55, ease: "back.out(2)" }, 0);
  chars.forEach((c, i) => {
    const settleAt = 0.18 + i * 0.045;
    const flips = { n: 0 };
    tl.to(
      flips,
      {
        n: 1,
        duration: settleAt,
        ease: "none",
        onUpdate: () => {
          c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        },
        onComplete: () => {
          c.textContent = real[i];
          c.style.width = "";
          c.style.textAlign = "";
        },
      },
      0,
    );
  });
  return tl;
}

/** Paper question marks float gently, each at its own pace. */
function float(mark: HTMLElement, i: number) {
  gsap.to(mark, {
    y: [-14, 10, -18][i % 3],
    rotation: [6, -8, 5][i % 3],
    duration: 3.2 + i * 0.7,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });
}

/**
 * An answer is inked in: its words surface out of a soft blur, rising a
 * touch, in a quick wave.
 * Returns the timeline (the split is undone when it ends).
 */
export function inkIn(answer: HTMLElement) {
  const s = SplitText.create(answer, { type: "words", aria: "auto" });
  const tl = gsap.timeline({ onComplete: () => s.revert() });
  tl.fromTo(
    s.words,
    { autoAlpha: 0, y: 10, filter: "blur(6px)" },
    { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.018, ease: "power2.out", clearProps: "filter" },
  );
  return tl;
}
