"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Seconds between two cards being dealt. */
const DEAL_GAP = 0.16;
/** How far each column drifts while you scroll past (px, desktop). */
const DEPTH = [34, 14, 26, 18];

/**
 * /services · 03 The building directory: seven floor cards dealt onto the wall.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave;
 *  2. desktop: the cards drop in as one face-down kraft stack in the middle
 *     of the wall, then are dealt out in floor order, each flying on a curve
 *     to its place and flipping face up halfway (a 2D flip: scaleX only);
 *     tablets and phones: each card is tossed up and flipped as it scrolls in;
 *  3. as a card lands its tape is pressed on, its coloured band wipes in,
 *     the floor number counts up (00 → 0X), and its title and text rise.
 *
 * Desktop: while you scroll, the columns drift at different speeds.
 * With a mouse, a card lifts and straightens, its arrow nudges up and a
 * soft light follows the pointer. The whole card is its "Know more" link.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useDirectoryReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(`[data-dir="${name}"]`, scope);
      const one = (name: string, scope: ParentNode) => scope.querySelector<HTMLElement>(`[data-dir="${name}"]`);
      const header = headerParts(root);
      const grid = one("grid", root);
      const slots = all("slot");
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const hidden = [header.label, header.heading, ...slots].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      const build = contextSafe(() => {
        /* ---------------- header ---------------- */
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        headTl.add(() => settleHeader(header, headSplits));

        if (!grid || !slots.length) return;

        const parts = slots.map((slot) => ({
          slot,
          float: one("float", slot),
          back: one("back", slot),
          tape: one("tape", slot),
          band: one("band", slot),
          num: one("num", slot),
          title: one("title", slot),
          text: one("text", slot),
        }));

        // split first: lines are measured from the page, so the cards must still be upright and in place
        const splitsFor = parts.map((p) => {
          const title = p.title ? SplitText.create(p.title, { type: "words", mask: "words", aria: "auto" }) : null;
          const text = p.text ? SplitText.create(p.text, { type: "lines", mask: "lines", aria: "auto" }) : null;
          return { title, text };
        });

        // face down, tape off, until each card is dealt
        parts.forEach((p) => {
          if (p.back) gsap.set(p.back, { autoAlpha: 1 });
          if (p.tape) gsap.set(p.tape, { autoAlpha: 0 });
        });

        /* ---------------- flip face up, then tape, band, number, words ---------------- */
        const turnOver = (tl: gsap.core.Timeline, i: number, at: number) => {
          const p = parts[i];
          const flipper = p.float ?? p.slot;

          // edge on, swap the kraft back for the face, open out again
          tl.to(flipper, { scaleX: 0, duration: 0.16, ease: "power2.in" }, at);
          if (p.back) tl.set(p.back, { autoAlpha: 0 }, at + 0.16);
          tl.to(flipper, { scaleX: 1, duration: 0.3, ease: "back.out(2)" }, at + 0.16);

          if (p.band) {
            tl.fromTo(
              p.band,
              { clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.inOut" },
              at + 0.2,
            );
          }

          if (p.num) {
            const num = p.num;
            const final = num.dataset.final ?? num.textContent ?? "";
            const target = parseInt(final, 10) || 0;
            const counter = { n: 0 };
            num.textContent = "00";
            tl.to(
              counter,
              {
                n: target,
                duration: 0.45 + target * 0.05,
                ease: "power1.out",
                onUpdate: () => {
                  num.textContent = String(Math.round(counter.n)).padStart(2, "0");
                },
                onComplete: () => {
                  num.textContent = final;
                },
              },
              at + 0.35,
            ).fromTo(num, { scale: 1 }, { keyframes: { scale: [1.18, 1] }, duration: 0.35, ease: "power2.out" }, at + 0.8 + target * 0.05);
          }

          const { title, text } = splitsFor[i];
          if (title) tl.from(title.words, { yPercent: 110, duration: 0.55, stagger: 0.06, ease: "power3.out" }, at + 0.4);
          if (text) tl.from(text.lines, { yPercent: 105, duration: 0.6, stagger: 0.07, ease: "power3.out" }, at + 0.5);

          // the tape slapped on once it has landed
          if (p.tape) {
            tl.fromTo(
              p.tape,
              { autoAlpha: 0, y: -16, scaleX: 1.4, scaleY: 1.6 },
              { autoAlpha: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.28, ease: "power3.in" },
              at + 0.55,
            ).to(p.tape, { scaleY: 0.85, duration: 0.06, yoyo: true, repeat: 1 }, at + 0.83);
          }
        };

        const settle = (indexes: number[]) => () => {
          indexes.forEach((i) => {
            const p = parts[i];
            splitsFor[i].title?.revert();
            splitsFor[i].text?.revert();
            gsap.set(p.slot, { clearProps: "transform,opacity,visibility,zIndex" });
            if (p.float) gsap.set(p.float, { scaleX: 1 });
            if (p.back) gsap.set(p.back, { clearProps: "opacity,visibility" });
            if (p.tape) gsap.set(p.tape, { clearProps: "transform,opacity,visibility" });
            if (p.band) gsap.set(p.band, { clearProps: "clipPath" });
            if (p.num) {
              gsap.set(p.num, { clearProps: "transform" });
              p.num.textContent = p.num.dataset.final ?? p.num.textContent;
            }
          });
        };

        if (desktop) {
          /* ---------------- the deal ---------------- */
          const box = grid.getBoundingClientRect();
          const cx = box.left + box.width / 2;
          const cy = box.top + Math.min(box.height / 2, 300);
          const offsets = slots.map((slot) => {
            const r = slot.getBoundingClientRect();
            return { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2) };
          });

          const n = slots.length;
          slots.forEach((slot, i) => {
            gsap.set(slot, { x: offsets[i].x, y: offsets[i].y, rotation: (i % 2 ? 1 : -1) * (2 + (i % 3) * 1.5), zIndex: n - i });
          });

          const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 75%", once: true } });

          // the stack drops in, card by card
          tl.fromTo(
            slots,
            { autoAlpha: 0, y: (i: number) => offsets[i].y + 70 },
            { autoAlpha: 1, y: (i: number) => offsets[i].y, duration: 0.5, stagger: 0.04, ease: "power3.out" },
            0,
          );

          slots.forEach((slot, i) => {
            const at = 0.7 + i * DEAL_GAP;
            // a curved flight: across eases in and out, down settles early
            tl.to(slot, { x: 0, duration: 0.85, ease: "power2.inOut" }, at)
              .to(slot, { y: 0, duration: 0.85, ease: "power3.out" }, at)
              .to(slot, { rotation: 0, duration: 0.9, ease: "back.out(1.6)" }, at)
              .fromTo(slot, { scale: 1 }, { keyframes: { scale: [1.08, 1] }, duration: 0.85, ease: "sine.inOut" }, at)
              .set(slot, { zIndex: n + i }, at);
            turnOver(tl, i, at + 0.3);
          });
          tl.add(settle(slots.map((_, i) => i)));

          /* ---------------- depth: columns drift at their own speeds ---------------- */
          parts.forEach((p, i) => {
            if (!p.float) return;
            const d = DEPTH[i % DEPTH.length];
            gsap.fromTo(
              p.float,
              { y: d },
              { y: -d, ease: "none", scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: 0.9 } },
            );
          });
        } else {
          /* ---------------- one card at a time ---------------- */
          slots.forEach((slot, i) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: slot, start: "top 88%", once: true } });
            tl.fromTo(
              slot,
              { autoAlpha: 0, y: 90, rotation: i % 2 ? 9 : -9 },
              { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "power3.out" },
              0,
            );
            turnOver(tl, i, 0.15);
            tl.add(settle([i]));
          });
        }

        /* ---------------- lift, straighten and the light under the mouse ---------------- */
        if (canHover) {
          slots.forEach((slot) => {
            const card = one("card", slot);
            const arrow = one("arrow", slot);
            const sheen = one("sheen", slot);
            if (!card) return;
            const tilt = parseFloat(slot.dataset.rotate ?? "0") || 0;
            let rect: DOMRect | null = null;

            const enter = contextSafe(() => {
              rect = card.getBoundingClientRect();
              gsap.to(card, { y: -10, rotation: -tilt, scale: 1.025, duration: 0.45, ease: "power3.out", overwrite: "auto" });
              if (arrow) gsap.to(arrow, { y: -6, duration: 0.4, ease: "back.out(3)", overwrite: "auto" });
              if (sheen) gsap.to(sheen, { opacity: 1, duration: 0.35, overwrite: "auto" });
            });
            const move = (e: PointerEvent) => {
              if (!rect || !sheen) return;
              sheen.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
              sheen.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
            };
            const leave = contextSafe(() => {
              rect = null;
              gsap.to(card, {
                y: 0,
                rotation: 0,
                scale: 1,
                duration: 0.7,
                ease: "elastic.out(1, 0.55)",
                overwrite: "auto",
                onComplete: () => gsap.set(card, { clearProps: "transform" }),
              });
              if (arrow) gsap.to(arrow, { y: 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
              if (sheen) gsap.to(sheen, { opacity: 0, duration: 0.5, overwrite: "auto" });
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
