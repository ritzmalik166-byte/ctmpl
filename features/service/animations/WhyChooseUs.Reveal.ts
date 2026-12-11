"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Seconds between two notes going up. */
const NOTE_GAP = 0.26;

/**
 * /services · 04 Why choose our services: five reasons pinned to the wall.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave, the intro
 *     rising line by line;
 *  2. one note at a time, a push pin falls in from in front of the wall and
 *     bites (a little squash), and its note swings down from it like a
 *     pendulum until it hangs still (2D rotation about the pin);
 *  3. the note's title pops on word by word, then its text rises line by line.
 *
 * Afterwards each note sways gently on its pin, each at its own pace
 * (paused while the section is off screen). With a mouse, a note lifts off
 * the wall and straightens, leaning a touch towards the pointer; its shadow
 * deepens, a highlighter sweeps under its title, a soft light follows the
 * pointer, its bottom corner peels up and its pin gives a wiggle.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useWhyChooseUsReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-why="${name}"]`, scope);
      const one = (name: string, scope: ParentNode) => scope.querySelector<HTMLElement>(`[data-why="${name}"]`);
      const header = headerParts(root);
      const grid = one("grid", root);
      const slots = all("slot");
      const notes = slots.map((slot) => one("note", slot));
      const pins = slots.map((slot) => one("pin", slot));
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const hidden = [header.label, header.heading, header.lead, ...notes, ...pins].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      /** The pin's centre, as a transform origin on its note (the note fills the slot). */
      const pivot = (i: number) => {
        const pin = pins[i];
        return pin ? `${pin.offsetLeft + 7}px ${pin.offsetTop + 7}px` : "50% 0%";
      };

      /** A gentle sway on the pin once a note has settled, only while the wall is on screen. */
      const breeze = contextSafe((i: number) => {
        const note = notes[i];
        if (!note) return;
        const tilt = 0.45 + (i % 3) * 0.2;
        const sway = gsap
          .fromTo(
            note,
            { rotation: -tilt },
            { rotation: tilt, duration: 2.4 + (i % 4) * 0.5, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true, transformOrigin: pivot(i) },
          )
          .progress(0.5);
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

        if (!grid || !slots.length) return;

        /* ---------------- pin, swing, write: one note ---------------- */
        const pinUp = (tl: gsap.core.Timeline, i: number, at: number, splits: SplitText[]) => {
          const note = notes[i];
          const pin = pins[i];
          if (!note) return;
          const title = one("title", note);
          const text = one("text", note);
          const side = i % 2 ? 1 : -1;

          // split first: lines are measured from the page, so the note must still be upright
          const titleSplit = title ? SplitText.create(title, { type: "words", aria: "auto" }) : null;
          const textSplit = text ? SplitText.create(text, { type: "lines", mask: "lines", aria: "auto" }) : null;
          if (titleSplit) splits.push(titleSplit);
          if (textSplit) splits.push(textSplit);

          if (pin) {
            tl.fromTo(
              pin,
              { autoAlpha: 0, y: -110, scale: 2.4, rotation: -30 },
              { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.4, ease: "power3.in" },
              at,
            )
              .to(pin, { scaleX: 1.25, scaleY: 0.75, duration: 0.08, ease: "power1.out" }, at + 0.4)
              .to(pin, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }, at + 0.48);
          }

          // let go from the side, it swings down on its pin and comes to rest
          tl.set(note, { transformOrigin: pivot(i) }, at)
            .fromTo(note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, at + 0.38)
            .fromTo(
              note,
              { rotation: side * 68, y: -14 },
              { rotation: 0, y: 0, duration: 1.7, ease: "elastic.out(1, 0.32)" },
              at + 0.38,
            );

          if (titleSplit) {
            tl.from(titleSplit.words, { autoAlpha: 0, scale: 0.4, y: 12, duration: 0.5, stagger: 0.06, ease: "back.out(2.4)" }, at + 0.85);
          }
          if (textSplit) tl.from(textSplit.lines, { yPercent: 105, duration: 0.6, stagger: 0.07, ease: "power3.out" }, at + 1.05);
        };

        const settle = (indexes: number[], splits: SplitText[]) => () => {
          splits.forEach((s) => s.revert());
          indexes.forEach((i) => {
            if (notes[i]) gsap.set(notes[i], { clearProps: "transform,opacity,visibility" });
            if (pins[i]) gsap.set(pins[i], { clearProps: "transform,opacity,visibility" });
            breeze(i);
          });
        };

        if (desktop) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 80%", once: true } });
          slots.forEach((_, i) => pinUp(tl, i, 0.2 + i * NOTE_GAP, splits));
          tl.add(settle(slots.map((_, i) => i), splits));
        } else {
          slots.forEach((slot, i) => {
            const splits: SplitText[] = [];
            const tl = gsap.timeline({ scrollTrigger: { trigger: slot, start: "top 85%", once: true } });
            pinUp(tl, i, 0, splits);
            tl.add(settle([i], splits));
          });
        }

        /* ---------------- hover: lift off the wall, straighten, follow the pointer ---------------- */
        if (canHover) {
          slots.forEach((slot, i) => {
            const note = notes[i];
            if (!note) return;
            const pin = pins[i];
            const curl = one("curl", note);
            const sheen = one("sheen", note);
            const lift = one("lift", slot);
            const tilt = parseFloat(slot.dataset.rotate ?? "0") || 0;

            // the slot leans a little towards the pointer, on top of straightening the note's own tilt
            const lean = gsap.quickTo(slot, "rotation", { duration: 0.5, ease: "power3.out" });
            let rect: DOMRect | null = null;
            let over = false;

            const enter = contextSafe(() => {
              over = true;
              rect = slot.getBoundingClientRect();
              gsap.to(slot, { y: -14, scale: 1.035, zIndex: 5, duration: 0.5, ease: "power3.out", overwrite: "auto" });
              lean(-tilt);
              if (lift) gsap.to(lift, { opacity: 1, y: 10, duration: 0.5, ease: "power3.out", overwrite: "auto" });
              // looked up each time: undoing the title's split puts fresh elements back
              const mark = one("mark", note);
              if (mark) {
                gsap.fromTo(
                  mark,
                  { scaleX: 0, autoAlpha: 1, transformOrigin: "0% 50%" },
                  { scaleX: 1, duration: 0.45, ease: "power3.inOut", delay: 0.05, overwrite: "auto" },
                );
              }
              if (sheen) gsap.to(sheen, { opacity: 1, duration: 0.35, overwrite: "auto" });
              if (curl) gsap.fromTo(curl, { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1.25, duration: 0.5, ease: "back.out(2.2)", overwrite: "auto" });
              if (pin) gsap.fromTo(pin, { rotation: 0 }, { keyframes: { rotation: [-16, 12, -7, 3, 0] }, duration: 0.7, ease: "power1.inOut", overwrite: "auto" });
            });
            const move = (e: PointerEvent) => {
              if (!over || !rect) return;
              const px = (e.clientX - rect.left) / rect.width;
              const py = (e.clientY - rect.top) / rect.height;
              lean(-tilt + (px - 0.5) * 3);
              if (sheen) {
                sheen.style.setProperty("--mx", `${px * 100}%`);
                sheen.style.setProperty("--my", `${py * 100}%`);
              }
            };
            const leave = contextSafe(() => {
              over = false;
              rect = null;
              lean(0);
              gsap.to(slot, {
                y: 0,
                scale: 1,
                duration: 0.8,
                ease: "elastic.out(1, 0.5)",
                overwrite: "auto",
                onComplete: () => {
                  if (!over) gsap.set(slot, { clearProps: "transform,zIndex" });
                },
              });
              if (lift) gsap.to(lift, { opacity: 0, y: 0, duration: 0.4, overwrite: "auto" });
              const mark = one("mark", note);
              if (mark) gsap.to(mark, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "power2.in", overwrite: "auto" });
              if (sheen) gsap.to(sheen, { opacity: 0, duration: 0.4, overwrite: "auto" });
              if (curl) gsap.to(curl, { autoAlpha: 0, scale: 0.2, duration: 0.3, ease: "power2.in", overwrite: "auto" });
            });

            slot.addEventListener("pointerenter", enter);
            slot.addEventListener("pointermove", move);
            slot.addEventListener("pointerleave", leave);
            cleanups.push(() => {
              slot.removeEventListener("pointerenter", enter);
              slot.removeEventListener("pointermove", move);
              slot.removeEventListener("pointerleave", leave);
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
