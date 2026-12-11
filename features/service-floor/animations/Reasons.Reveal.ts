"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "./header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** The gap between notes going up (s). */
const NOTE_GAP = 0.22;

/**
 * Service floor · 04 Why choose us: sticky notes pinned to the wall.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave, the lead note;
 *  2. one after another, a push pin drops in from in front of the wall and
 *     is pressed home (a little squash as it bites), and its sticky note
 *     unfolds down from it, swinging on the pin until it settles;
 *  3. the note's title pops on word by word, and its text rises line by line.
 *
 * Afterwards the wall stays alive:
 *  - a breeze: each note sways gently on its pin, each at its own pace
 *    (paused while the section is off screen);
 *  - a draught: when you scroll, the notes' bottom edges lift off the wall,
 *    more the faster you go, and drop back when you stop;
 *  - with a mouse, a note peels up from the bottom towards you and its pin
 *    gives a little wiggle.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useReasonsReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-reasons="${name}"]`, scope);
      const header = headerParts(root);
      const grid = root.querySelector<HTMLElement>('[data-reasons="notes"]');
      const slots = all("slot");
      const notes = all("note");
      const pins = all("pin");
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const hidden = [header.label, header.heading, header.lead, ...notes, ...pins].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      /** Starts the breeze on a note once it has settled (context-safe: reverted on unmount). */
      const breeze = contextSafe((note: HTMLElement, i: number) => {
        const sway = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
        const tilt = 0.5 + (i % 3) * 0.2;
        sway
          .fromTo(
            note,
            { rotation: -tilt },
            { rotation: tilt, duration: 2.6 + (i % 4) * 0.45, ease: "sine.inOut", transformOrigin: "50% 0%" },
          )
          .progress(0.5);
        // only while the wall is on screen
        ScrollTrigger.create({
          trigger: grid ?? note,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? sway.play() : sway.pause()),
        });
        if (ScrollTrigger.isInViewport(grid ?? note)) sway.play();
      });

      const build = contextSafe(() => {
        /* ---------------- header ---------------- */
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        headTl.add(() => settleHeader(header, headSplits));

        if (!grid || !notes.length) return;

        /* ---------------- pin, unfold, write: one note ---------------- */
        const pinUp = (tl: gsap.core.Timeline, i: number, at: number, splits: SplitText[]) => {
          const note = notes[i];
          const pin = pins[i];
          const [title] = all("title", note);
          const [text] = all("text", note);

          if (pin) {
            // falls in from in front of the wall, bites, squashes and springs back
            tl.fromTo(
              pin,
              { autoAlpha: 0, y: -110, scale: 2.4, rotation: -30 },
              { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.42, ease: "power3.in" },
              at,
            )
              .to(pin, { scaleX: 1.25, scaleY: 0.75, duration: 0.08, ease: "power1.out" }, at + 0.42)
              .to(pin, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }, at + 0.5);
          }

          // folded up flat behind the pin, it drops open and swings until it hangs still
          tl.set(note, { transformPerspective: 900, transformOrigin: "50% 0%" }, at)
            .fromTo(note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, at + 0.42)
            .fromTo(note, { rotationX: -92 }, { rotationX: 0, duration: 1.3, ease: "elastic.out(1, 0.45)" }, at + 0.42)
            .fromTo(
              note,
              { rotation: i % 2 ? 9 : -9 },
              { rotation: 0, duration: 1.8, ease: "elastic.out(1.1, 0.3)" },
              at + 0.48,
            );

          if (title) {
            const s = SplitText.create(title, { type: "words", aria: "auto" });
            splits.push(s);
            tl.from(s.words, { autoAlpha: 0, scale: 0.4, y: 12, duration: 0.5, stagger: 0.06, ease: "back.out(2.4)" }, at + 0.85);
          }
          if (text) {
            const s = SplitText.create(text, { type: "lines", mask: "lines", aria: "auto" });
            splits.push(s);
            tl.from(s.lines, { yPercent: 100, duration: 0.6, stagger: 0.07, ease: "power3.out" }, at + 1.05);
          }
        };

        const settle = (indexes: number[], splits: SplitText[]) => () => {
          splits.forEach((s) => s.revert());
          indexes.forEach((i) => {
            gsap.set(notes[i], { clearProps: "transform,opacity,visibility" });
            if (pins[i]) gsap.set(pins[i], { clearProps: "transform,opacity,visibility" });
            breeze(notes[i], i);
          });
        };

        if (desktop) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 80%", once: true } });
          notes.forEach((_, i) => pinUp(tl, i, 0.3 + i * NOTE_GAP, splits));
          tl.add(settle(notes.map((_, i) => i), splits));
        } else {
          notes.forEach((note, i) => {
            const splits: SplitText[] = [];
            const tl = gsap.timeline({ scrollTrigger: { trigger: slots[i] ?? note, start: "top 85%", once: true } });
            pinUp(tl, i, 0, splits);
            tl.add(settle([i], splits));
          });
        }

        /* ---------------- the draught and the peel (one value per note: rotationX of its holder) ---------------- */
        const holders = all("holder");
        const state = holders.map(() => ({ peel: 0, draught: 0 }));
        const turn = holders.map((holder) => {
          gsap.set(holder, { transformPerspective: 800, transformOrigin: "50% 0%" });
          return gsap.quickTo(holder, "rotationX", { duration: 0.7, ease: "power3.out" });
        });
        const apply = (i: number) => turn[i](state[i].peel + state[i].draught);

        let calm: gsap.core.Tween | null = null;
        ScrollTrigger.create({
          trigger: grid,
          start: "top bottom",
          end: "bottom top",
          onUpdate: contextSafe((self: ScrollTrigger) => {
            // bottoms lift towards you, against the direction of travel
            const v = gsap.utils.clamp(-14, 14, -self.getVelocity() / 180);
            state.forEach((s, i) => {
              s.draught = v * (0.75 + (i % 3) * 0.2);
              apply(i);
            });
            calm?.kill();
            calm = gsap.delayedCall(0.12, () =>
              state.forEach((s, i) => {
                s.draught = 0;
                apply(i);
              }),
            );
          }),
        });

        if (canHover) {
          holders.forEach((holder, i) => {
            const pin = pins[i];
            const enter = contextSafe(() => {
              state[i].peel = 16;
              apply(i);
              gsap.to(holder, { y: -6, duration: 0.4, ease: "power3.out", overwrite: "auto" });
              if (pin) gsap.fromTo(pin, { rotation: 0 }, { keyframes: { rotation: [-14, 10, -6, 0] }, duration: 0.6, ease: "power1.inOut" });
            });
            const leave = contextSafe(() => {
              state[i].peel = 0;
              apply(i);
              gsap.to(holder, { y: 0, duration: 0.7, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
            });
            holder.addEventListener("pointerenter", enter);
            holder.addEventListener("pointerleave", leave);
            cleanups.push(() => {
              holder.removeEventListener("pointerenter", enter);
              holder.removeEventListener("pointerleave", leave);
            });
          });
        }
      });

      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => {
        stopWaiting();
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: ref },
  );

  return ref;
}
