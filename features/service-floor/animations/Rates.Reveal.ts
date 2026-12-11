"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Service floor · 05 Advertising rates: off the printing press.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the label rises and its paper plane flies in; the headline's words are
 *     stamped onto the paper one by one, like a rubber stamp coming down hard
 *     (the block gives a little jolt with each), and the red word lands last
 *     with an ink splat behind it;
 *  2. an ink roller rolls down the paragraphs, and the text is printed in
 *     behind it, sharpening out of a slight smudge;
 *  3. the rate-card button pushes up out of its slot;
 *  4. the sticky note slaps onto the wall, its words are written on, and a few
 *     drops of ink drip from it.
 *
 * Afterwards the note flutters gently while on screen; with a mouse, hovering
 * it lifts its corner off the wall.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useRatesReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-rates="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-rates="${name}"]`, root);

      const head = one("head");
      const label = one("label");
      const heading = one("heading");
      const splat = one("splat");
      const copy = one("copy");
      const roller = one("roller");
      const action = one("action");
      const noteWrap = one("note-wrap");
      const note = one("note");
      const noteText = one("note-text");
      const drops = all("drop");

      const hidden = [label, heading, copy, action, noteWrap].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });
      if (splat) gsap.set(splat, { autoAlpha: 0, scale: 0 });
      if (roller) gsap.set(roller, { autoAlpha: 0 });
      gsap.set(drops, { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let ready = false;
      let stopWaiting = () => {};

      const build = contextSafe(() => {
        const splits: SplitText[] = [];

        /* ---------------- the headline, stamped ---------------- */
        if (head) {
          const trigger = { trigger: head, start: "top 80%", once: true };
          const tl = gsap.timeline({ scrollTrigger: trigger });
          if (label) {
            tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8, ease: "power3.out" }, 0);
            const plane = label.querySelector("img");
            if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, trigger);
          }
          if (heading) {
            const s = SplitText.create(heading, { type: "words", aria: "auto" });
            splits.push(s);
            gsap.set(heading, { autoAlpha: 1 });
            const plain = s.words.filter((w) => !(w as HTMLElement).closest(".text-brand-red"));
            const red = s.words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
            gsap.set(s.words, { autoAlpha: 0 });
            [...plain, ...red].forEach((word, i) => {
              const at = 0.2 + i * 0.13 + (red.includes(word) ? 0.25 : 0);
              tl.fromTo(
                word,
                { autoAlpha: 0, scale: 2.2, rotation: gsap.utils.random(-10, 10), y: -10 },
                { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.32, ease: "power4.in" },
                at,
              );
              // the jolt as the stamp comes down
              tl.to(heading, { keyframes: { y: [2, -1, 0] }, duration: 0.18, ease: "none" }, at + 0.32);
            });
            if (splat && red.length && head) {
              // the splat sits behind the red word(s)
              const h = head.getBoundingClientRect();
              const first = (red[0] as HTMLElement).getBoundingClientRect();
              const last = (red[red.length - 1] as HTMLElement).getBoundingClientRect();
              const width = Math.max(last.right, first.right) - first.left;
              gsap.set(splat, {
                left: first.left - h.left - width * 0.15,
                top: first.top - h.top - first.height * 0.15,
                width: width * 1.3,
                height: first.height * 1.3,
              });
              const at = 0.2 + (plain.length + red.length) * 0.13 + 0.25 + 0.3;
              tl.fromTo(splat, { autoAlpha: 0, scale: 0.2, rotation: -20 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.6)" }, at);
            }
          }
        }

        /* ---------------- the press: roller down the paragraphs ---------------- */
        if (copy) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: copy, start: "top 82%", once: true } });
          const height = copy.offsetHeight;
          const pass = gsap.utils.clamp(1.2, 2.2, height / 140);
          tl.set(copy, { autoAlpha: 1 }, 0)
            .fromTo(
              copy,
              { clipPath: "inset(0% 0% 100% 0%)", filter: "blur(3px)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: pass, ease: "power1.inOut" },
              0.1,
            )
            .to(copy, { filter: "blur(0px)", duration: 0.6, ease: "power2.out" }, 0.1 + pass * 0.6);
          if (roller) {
            tl.fromTo(roller, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0)
              .to(roller, { y: height, duration: pass, ease: "power1.inOut" }, 0.1)
              .to(roller.querySelector("[data-rates='roller-grain']"), { backgroundPositionY: "-60px", duration: pass, ease: "power1.inOut" }, 0.1)
              .to(roller, { autoAlpha: 0, x: 40, duration: 0.35, ease: "power2.in" }, 0.1 + pass);
          }
          tl.add(() => gsap.set(copy, { clearProps: "clipPath,filter,opacity,visibility" }));
        }

        /* ---------------- the button out of its slot, the note slapped on ---------------- */
        const lower = action ?? noteWrap;
        if (lower) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: lower, start: "top 86%", once: true } });
          if (action) {
            tl.fromTo(
              action,
              { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)", y: 26 },
              { clipPath: "inset(-20% -20% -20% -20%)", y: 0, duration: 0.7, ease: "power3.out" },
              0.2,
            );
          }
          if (noteWrap && note) {
            tl.fromTo(
              noteWrap,
              { autoAlpha: 0, scale: 1.35, y: -30, rotation: -12 },
              { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.45, ease: "power4.in" },
              0.55,
            ).to(note, { keyframes: { scaleY: [0.94, 1.03, 1] }, transformOrigin: "50% 0%", duration: 0.4, ease: "power1.out" }, 1);
            if (noteText) {
              const s = SplitText.create(noteText, { type: "lines", aria: "auto" });
              splits.push(s);
              s.lines.forEach((line, i) => {
                tl.fromTo(line, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -3% -20% 0%)", duration: 0.55, ease: "power1.inOut" }, 1.1 + i * 0.45);
              });
            }
            drops.forEach((drop, i) => {
              const at = 1.4 + i * 0.35;
              tl.fromTo(drop, { autoAlpha: 0, scale: 0, y: 0 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(3)" }, at)
                .to(drop, { y: 46 + i * 12, scaleY: 1.4, duration: 0.7, ease: "power2.in" }, at + 0.35)
                .to(drop, { autoAlpha: 0, duration: 0.2 }, at + 0.95);
            });
          }
          tl.add(() => {
            splits.forEach((s) => s.revert());
            gsap.set([label, heading, action, noteWrap, note].filter(Boolean), { clearProps: "transform,opacity,visibility,clipPath" });
            flutter();
            ready = true;
          });
        }
      });

      /** The note flutters gently on its pin while on screen. */
      const flutter = contextSafe(() => {
        if (!note) return;
        const f = gsap.fromTo(note, { rotationX: 0 }, { rotationX: 10, transformPerspective: 600, transformOrigin: "50% 0%", duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
        ScrollTrigger.create({ trigger: note, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? f.play() : f.pause()) });
        if (ScrollTrigger.isInViewport(note)) f.play();
      });

      // hover: the note's corner lifts off the wall
      if (noteWrap && note && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const enter = contextSafe(() => {
          if (!ready) return;
          gsap.to(noteWrap, { rotation: -3, scale: 1.04, y: -4, transformOrigin: "50% 0%", duration: 0.45, ease: "back.out(2)", overwrite: "auto" });
        });
        const leave = contextSafe(() => {
          if (!ready) return;
          gsap.to(noteWrap, { rotation: 0, scale: 1, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
        });
        noteWrap.addEventListener("pointerenter", enter);
        noteWrap.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          noteWrap.removeEventListener("pointerenter", enter);
          noteWrap.removeEventListener("pointerleave", leave);
        });
      }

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
