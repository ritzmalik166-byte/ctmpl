"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_LEFT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * "What they said on the way out." Three index cards of kind words.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the label slides in with its paper plane; the headline is spelled out
 *     letter by letter, each letter flipping up off the line like a card turned over;
 *  2. the cards are dealt: they start as one squared-up deck in the middle,
 *     then are flicked out one by one to their places, each on an arc with a
 *     spin that settles to its own tilt; its pin is pushed in as it lands;
 *  3. on each card the red quote mark springs up, the words come up line by
 *     line, and who said it is typed.
 * While scrolling past (from lg, with the cards side by side) they drift at
 * different speeds, as if pinned at different depths.
 *
 * Hover (mouse): the card swings on its pin, leaning after the pointer, and
 * its quote mark gives a little hop; leaving lets it swing back to rest.
 *
 * Waits for fonts and the welcome gateway. With reduced motion everything is simply there.
 */
export function useKindWordsReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-kind="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-kind="${name}"]`, root);

      const label = one("label");
      const heading = one("heading");
      const items = all("item");
      const cards = all("card");
      const pins = all("pin");
      const marks = all("mark");
      const quotes = all("quote");
      const names = all("name");

      gsap.set([label, heading, ...cards, ...pins, ...marks, ...quotes, ...names].filter(Boolean), { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};
      let ready = false;

      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: label ?? root, start: "top 80%", once: true }, defaults: { ease: "power3.out" } });

        if (label) {
          tl.fromTo(label, { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.7 }, 0);
          const plane = label.querySelector("img");
          if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_LEFT, { trigger: label, start: "top 80%", once: true });
        }
        if (heading) {
          const s = SplitText.create(heading, { type: "words,chars", aria: "auto" });
          splits.push(s);
          gsap.set(heading, { autoAlpha: 1 });
          tl.fromTo(
            s.chars,
            { autoAlpha: 0, rotationX: -100, transformPerspective: 400, transformOrigin: "50% 100%" },
            { autoAlpha: 1, rotationX: 0, duration: 0.6, ease: "back.out(1.8)", stagger: 0.022 },
            0.1,
          );
        }

        /* --- the deal: from one deck in the middle, out to their places --- */
        const r = root.getBoundingClientRect();
        const deckX = r.left + r.width / 2;
        const firstTop = cards.length ? cards[0].getBoundingClientRect().top : 0;
        const dealAt = 0.55;
        cards.forEach((card, i) => {
          const c = card.getBoundingClientRect();
          const zoom = card.offsetWidth ? c.width / card.offsetWidth : 1;
          const dx = (deckX - (c.left + c.width / 2)) / zoom;
          const dy = Math.max(-260, (firstTop - c.top) / zoom); // stacked (phones): the deck sits by the first card
          const spin = (i - (cards.length - 1) / 2) * 9 + (i % 2 ? 14 : -14);
          const at = dealAt + i * 0.28;
          tl.set(card, { autoAlpha: 1, x: dx, y: dy + i * -3, rotation: (i - 1) * 2, scale: 0.92, zIndex: cards.length - i }, dealAt - 0.25)
            .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, dealAt - 0.25)
            .to(card, { x: 0, duration: 0.75, ease: "power3.out" }, at)
            .to(card, { keyframes: { y: [dy, dy - 60, 0], ease: "sine.inOut" }, duration: 0.75 }, at)
            .to(card, { rotation: 0, scale: 1, duration: 0.95, ease: "back.out(1.6)", startAt: { rotation: spin } }, at + 0.02);
          if (pins[i]) tl.fromTo(pins[i], { autoAlpha: 0, y: -34, scale: 2 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: "power4.in" }, at + 0.7);
          // the card gives under the pin
          tl.to(card, { keyframes: { scaleY: [1, 0.97, 1] }, duration: 0.25, ease: "sine.out" }, at + 0.93);

          if (marks[i])
            tl.fromTo(
              marks[i],
              { autoAlpha: 0, scale: 0.2, rotation: -40, transformOrigin: "50% 70%" },
              { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: "back.out(3)" },
              at + 0.9,
            );
          if (quotes[i]) {
            const s = SplitText.create(quotes[i], { type: "lines", mask: "lines", aria: "auto" });
            splits.push(s);
            gsap.set(quotes[i], { autoAlpha: 1 });
            tl.from(s.lines, { yPercent: 110, duration: 0.6, stagger: 0.06, ease: "power3.out" }, at + 1.0);
          }
          if (names[i]) {
            const s = SplitText.create(names[i], { type: "chars", aria: "auto" });
            splits.push(s);
            gsap.set(names[i], { autoAlpha: 1 });
            tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.03, ease: "none" }, at + 1.35);
          }
        });

        tl.add(() => {
          splits.forEach((x) => x.revert());
          gsap.set([label, heading, ...marks, ...quotes, ...names].filter(Boolean), { clearProps: "transform,opacity,visibility" });
          gsap.set([...cards, ...pins], { clearProps: "transform,opacity,visibility,zIndex" });
          ready = true;
          drift();
        });
      });

      /* --- drifting at different depths while scrolling past (cards side by side) --- */
      const drift = contextSafe(() => {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          const depth = [-28, 22, -14];
          items.forEach((item, i) =>
            gsap.fromTo(
              item,
              { y: -depth[i % depth.length] },
              { y: depth[i % depth.length], ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.8 } },
            ),
          );
        });
        cleanups.push(() => mm.revert());
      });

      /* --- hover: the card swings on its pin after the pointer --- */
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        cards.forEach((card, i) => {
          const lean = (rotation: number) => gsap.to(card, { rotation, duration: 0.5, ease: "power2.out", overwrite: "auto" });
          const lift = (y: number) => gsap.to(card, { y, duration: 0.4, ease: "power2.out", overwrite: "auto" });
          const enter = contextSafe(() => {
            if (!ready) return;
            gsap.set(card, { transformOrigin: "50% 0%" });
            lift(-6);
            if (marks[i])
              gsap.fromTo(marks[i], { y: 0 }, { keyframes: { y: [0, -10, 0], rotation: [0, -12, 0] }, duration: 0.5, ease: "sine.inOut", overwrite: "auto" });
          });
          const move = contextSafe((e: PointerEvent) => {
            if (!ready) return;
            const b = card.getBoundingClientRect();
            const t = (e.clientX - b.left) / b.width - 0.5; // -0.5 … 0.5
            lean(-t * 6);
          });
          const leave = contextSafe(() => {
            if (!ready) return;
            gsap.to(card, { rotation: 0, y: 0, duration: 1.4, ease: "elastic.out(1.1, 0.25)", overwrite: true, clearProps: "transform" });
          });
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          });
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
