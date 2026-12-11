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
 * Service floor · 01 hero entrance, as soon as the page is up (it's above the
 * fold, so no scroll trigger):
 *  - the breadcrumb is typed out; the floor label rises and its paper plane
 *    flies in;
 *  - the headline's words rise from under their lines, then the red phrase
 *    gives a hop; the intro rises line by line; the buttons pop on;
 *  - the scene panel lifts into place from a slight tilt, its tape is pressed
 *    on and the caption note drops onto its pin and swings still;
 *  - the paper airplane glides in, then floats on the air.
 * As you scroll away, the copy and the panel part a little (gentle parallax).
 * The scene inside the panel runs its own animation (see features/service-floor/scenes).
 * Waits for fonts and the welcome gateway; with reduced motion everything is simply there.
 */
export function useHeroReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-hero="${name}"]`);
      const crumbs = one("crumbs");
      const label = one("label");
      const heading = one("heading");
      const intro = one("intro");
      const actions = one("actions");
      const plane = one("plane");
      const panel = one("panel");
      const tape = one("tape");
      const caption = one("caption");
      const buttons = actions ? gsap.utils.toArray<HTMLElement>(actions.children) : [];
      const planeShown = plane !== null && plane.getClientRects().length > 0;

      const hidden = [crumbs, label, heading, intro, panel, tape, caption, planeShown ? plane : null, ...buttons].filter(
        (el): el is HTMLElement => el !== null,
      );
      gsap.set(hidden, { autoAlpha: 0 });

      let stopWaiting = () => {};
      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const tl = gsap.timeline({ delay: 0.1, defaults: { ease: "power3.out" } });

        if (crumbs) {
          const s = SplitText.create(crumbs, { type: "chars", aria: "auto" });
          splits.push(s);
          gsap.set(crumbs, { autoAlpha: 1 });
          tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.025, ease: "none" }, 0);
        }
        if (label) {
          tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0.2);
          const labelPlane = label.querySelector("img");
          if (labelPlane) flyLabelPlane(labelPlane, FLIGHT_FROM_TOP_RIGHT, { trigger: root, start: "top bottom", once: true });
        }
        let at = 0.35;
        if (heading) {
          const s = SplitText.create(heading, { type: "lines,words", mask: "lines", aria: "auto" });
          splits.push(s);
          gsap.set(heading, { autoAlpha: 1 });
          tl.from(s.words, { yPercent: 115, rotation: 4, duration: 1, stagger: 0.05 }, at);
          at += s.words.length * 0.05 + 0.5;
          const highlight = s.words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
          if (highlight.length) {
            tl.to(highlight, { y: -8, scale: 1.06, duration: 0.22, ease: "power2.out", stagger: 0.05 }, at).to(
              highlight,
              { y: 0, scale: 1, duration: 0.6, ease: "bounce.out", stagger: 0.05 },
              at + 0.22,
            );
          }
        }
        if (intro) {
          const s = SplitText.create(intro, { type: "lines", mask: "lines", aria: "auto" });
          splits.push(s);
          gsap.set(intro, { autoAlpha: 1 });
          tl.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.08 }, 0.8);
        }
        if (buttons.length) {
          tl.fromTo(buttons, { autoAlpha: 0, y: 18, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(2)", stagger: 0.1 }, 1.15);
        }

        if (panel) {
          tl.fromTo(
            panel,
            { autoAlpha: 0, y: 60, rotation: 3, scale: 0.94, transformOrigin: "50% 0%" },
            { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 1.2, ease: "expo.out" },
            0.25,
          );
        }
        if (tape) tl.fromTo(tape, { autoAlpha: 0, scale: 1.7, y: -16 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.6)" }, 1);
        if (caption) {
          tl.fromTo(caption, { autoAlpha: 0, y: -50, rotation: -14, transformOrigin: "50% 0%" }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.in" }, 1.2).to(
            caption,
            { rotation: 0, duration: 1.8, ease: "elastic.out(1.2, 0.3)" },
            1.6,
          );
        }
        if (planeShown && plane) {
          tl.fromTo(plane, { autoAlpha: 0, x: -280, y: 140, rotation: 10 }, { autoAlpha: 0.9, x: 0, y: 0, rotation: 0, duration: 1.6, ease: "power3.out" }, 0.4);
        }

        tl.add(() => {
          splits.forEach((s) => s.revert());
          gsap.set([crumbs, label, heading, intro, panel, tape, caption, ...buttons].filter(Boolean), { clearProps: "transform,opacity,visibility" });
          if (planeShown && plane) {
            gsap.set(plane, { clearProps: "transform" });
            gsap.to(plane, { y: -8, rotation: -2, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
          }

          // scrolling away: the copy and the panel part a little
          const copy = heading?.parentElement;
          const scrub = { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 };
          if (copy) gsap.to(copy, { y: -40, ease: "none", scrollTrigger: scrub });
          if (panel) gsap.to(panel, { y: 30, ease: "none", scrollTrigger: scrub });
        });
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
