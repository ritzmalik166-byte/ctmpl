"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "./header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const HIDDEN_WRITING = "inset(-25% 100% -25% 0%)";
const SHOWN_WRITING = "inset(-25% -2% -25% 0%)";

/** How far apart the cards are dealt (s) and how long each flight takes. */
const DEAL_GAP = 0.14;
const FLIGHT = 0.95;

/**
 * Service floor · 03 What we offer.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave, the lead note;
 *  2. desktop: the index cards appear as a neat stack in the middle of the
 *     wall, then are dealt out one by one, each flying on a curve to its slot,
 *     lifted on the way and turning as it lands; phones and tablets: each card
 *     tips forward onto the wall as it scrolls up;
 *  3. as each card lands its tape is pressed on, the letter is typed, the
 *     title is written on, the red margin rule is drawn and the text rises
 *     line by line between the blue rules.
 *
 * While you're there (desktop):
 *  - the cards drift at slightly different speeds as you scroll, so the wall
 *    has depth;
 *  - with a mouse, a card tilts towards the pointer in 3D, lifts off the wall
 *    and catches a soft sheen of light where the pointer is.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useOfferReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-offer="${name}"]`, scope);
      const header = headerParts(root);
      const grid = root.querySelector<HTMLElement>('[data-offer="cards"]');
      const slots = all("slot");
      const cards = all("card");
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const hidden = [header.label, header.heading, header.lead, ...cards].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });
      gsap.set(all("tape"), { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      const build = contextSafe(() => {
        /* ---------------- header ---------------- */
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        headTl.add(() => settleHeader(header, headSplits));

        if (!grid || !cards.length) return;

        /* ---------------- what's on each card, written in as it lands ---------------- */
        const cardSplits: SplitText[] = [];
        const fillCard = (tl: gsap.core.Timeline, card: HTMLElement, at: number) => {
          const [tape] = all("tape", card);
          const [marker] = all("marker", card);
          const [title] = all("title", card);
          const [rule] = all("rule", card);
          const [text] = all("text", card);

          if (tape) {
            tl.fromTo(tape, { autoAlpha: 0, scale: 1.7, y: -16 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.6)" }, at);
          }
          if (marker) {
            const s = SplitText.create(marker, { type: "chars", aria: "auto" });
            cardSplits.push(s);
            tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.08, ease: "none" }, at + 0.1);
          }
          if (title) {
            tl.fromTo(title, { clipPath: HIDDEN_WRITING }, { clipPath: SHOWN_WRITING, duration: 0.6, ease: "power2.inOut" }, at + 0.25);
          }
          if (rule) {
            tl.fromTo(rule, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.55, ease: "power3.inOut" }, at + 0.45);
          }
          if (text) {
            const s = SplitText.create(text, { type: "lines", mask: "lines", aria: "auto" });
            cardSplits.push(s);
            tl.from(s.lines, { yPercent: 100, autoAlpha: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" }, at + 0.55);
          }
        };

        const settleCards = (targets: HTMLElement[]) => {
          gsap.set(targets, { clearProps: "transform,opacity,visibility" });
          targets.forEach((card) => {
            gsap.set(all("tape", card), { clearProps: "transform,opacity,visibility" });
            gsap.set([...all("title", card), ...all("rule", card)], { clearProps: "clipPath,transform" });
          });
        };

        if (desktop) {
          /* ---------------- deal the deck ---------------- */
          const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 80%", once: true } });

          // the deck sits in the middle of the grid; the first card dealt is on top
          const box = grid.getBoundingClientRect();
          const deckX = box.left + box.width / 2;
          const deckY = box.top + Math.min(box.height, 420) / 2;
          const n = cards.length;
          const offsets = cards.map((card, i) => {
            const r = card.getBoundingClientRect();
            return {
              x: deckX - (r.left + r.width / 2) + (i - n / 2) * 1.5,
              y: deckY - (r.top + r.height / 2) - i * 2,
              rotation: [-5, 3, -2, 6, -4, 2][i % 6],
            };
          });

          // each slot is its own stacking context (it drifts on scroll), so the stack order is set on the slots
          cards.forEach((card, i) => {
            gsap.set(card, { ...offsets[i], transformPerspective: 1200 });
            if (slots[i]) gsap.set(slots[i], { zIndex: 20 + n - i });
          });

          // the stack arrives
          tl.fromTo(
            cards,
            { autoAlpha: 0, scale: 0.85 },
            { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out", stagger: { each: 0.03, from: "end" } },
            0,
          );

          const dealAt = 0.65;
          cards.forEach((card, i) => {
            const at = dealAt + i * DEAL_GAP;
            // x and y on different eases: the card travels on a curve
            tl.to(card, { x: 0, duration: FLIGHT, ease: "power2.inOut" }, at)
              .to(card, { y: 0, duration: FLIGHT, ease: "power3.inOut" }, at)
              .to(card, { rotation: 0, duration: FLIGHT, ease: "back.out(1.6)" }, at)
              // lifted off the wall mid-flight, then set down
              .to(card, { scale: 1.08, rotationX: 10, duration: FLIGHT * 0.45, ease: "power2.out" }, at)
              .to(card, { scale: 1, rotationX: 0, duration: FLIGHT * 0.55, ease: "power2.in" }, at + FLIGHT * 0.45)
              // above everything while in the air, back on the wall once landed
              .set(slots[i] ?? card, { zIndex: 100 }, at)
              .set(slots[i] ?? card, { zIndex: 1 }, at + FLIGHT);
            fillCard(tl, card, at + FLIGHT - 0.05);
          });

          tl.add(() => {
            cardSplits.forEach((s) => s.revert());
            settleCards(cards);
            gsap.set(slots, { clearProps: "zIndex" });
          });

          /* ---------------- depth: the cards drift at different speeds ---------------- */
          slots.forEach((slot, i) => {
            const drift = [18, -10, 26, -16][i % 4];
            gsap.fromTo(
              slot,
              { y: drift },
              { y: -drift, ease: "none", scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: 0.8 } },
            );
          });
        } else {
          /* ---------------- phones and tablets: each card tips onto the wall ---------------- */
          cards.forEach((card) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 88%", once: true } });
            tl.fromTo(
              card,
              { autoAlpha: 0, y: 60, rotationX: -35, transformPerspective: 900, transformOrigin: "50% 0%" },
              { autoAlpha: 1, y: 0, rotationX: 0, duration: 0.9, ease: "power3.out" },
            );
            const own = cardSplits.length;
            fillCard(tl, card, 0.45);
            tl.add(() => {
              cardSplits.slice(own).forEach((s) => s.revert());
              settleCards([card]);
            });
          });
        }
      });

      /* ---------------- 3D tilt and sheen under the mouse ---------------- */
      if (canHover && desktop) {
        all("paper").forEach((paper) => {
          const [sheen] = all("sheen", paper);
          gsap.set(paper, { transformPerspective: 900, transformStyle: "preserve-3d" });
          const rx = gsap.quickTo(paper, "rotationX", { duration: 0.5, ease: "power3.out" });
          const ry = gsap.quickTo(paper, "rotationY", { duration: 0.5, ease: "power3.out" });
          const lift = (on: boolean) =>
            gsap.to(paper, { y: on ? -10 : 0, scale: on ? 1.035 : 1, duration: 0.5, ease: on ? "power3.out" : "elastic.out(1, 0.55)", overwrite: "auto" });

          const move = contextSafe((e: PointerEvent) => {
            const r = paper.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            ry((px - 0.5) * 14);
            rx((0.5 - py) * 12);
            if (sheen) {
              sheen.style.setProperty("--mx", `${px * 100}%`);
              sheen.style.setProperty("--my", `${py * 100}%`);
            }
          });
          const enter = contextSafe(() => {
            lift(true);
            if (sheen) gsap.to(sheen, { opacity: 1, duration: 0.35 });
          });
          const leave = contextSafe(() => {
            rx(0);
            ry(0);
            lift(false);
            if (sheen) gsap.to(sheen, { opacity: 0, duration: 0.5 });
          });

          paper.addEventListener("pointerenter", enter);
          paper.addEventListener("pointermove", move);
          paper.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            paper.removeEventListener("pointerenter", enter);
            paper.removeEventListener("pointermove", move);
            paper.removeEventListener("pointerleave", leave);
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
