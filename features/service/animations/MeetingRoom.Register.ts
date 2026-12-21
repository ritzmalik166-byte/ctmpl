"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const UNINKED = "inset(-25% 100% -25% -3%)";
const INKED = "inset(-25% -3% -25% -3%)";
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * The meeting room as "Sign the register" (the Clients page): the green card
 * is the visitor pass we issue you, and it gets stamped.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the label rises with its paper plane; the headline is inked on word by
 *     word, left to right, as if signed with a pen, and the highlight
 *     ("this wall") is then underlined with a hand-drawn ink stroke;
 *  2. the pass is fed out of a slot, line by line like a printer, and settles
 *     with a little wobble; the tape is pressed on;
 *  3. its details are typed on, key by key; the buttons punch in;
 *  4. the round WELCOME stamp slams down: the pass jolts under it and ink
 *     spatters around it.
 *
 * Hovering the pass (mouse): it leans after the pointer, and the stamp lifts
 * and presses down again with a fresh ring of ink. Kept flat (2D), and cleared
 * when it ends, so the card's text stays crisp.
 *
 * Waits for fonts and the welcome gateway; splits are undone once played.
 * With reduced motion everything is simply there.
 */
export function useMeetingRoomRegister<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-meet="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-meet="${name}"]`, root);

      const copy = one("copy");
      const label = one("label");
      const heading = one("heading");
      const intro = one("intro");
      const door = one("door");
      const card = one("card");
      const tape = one("tape");
      const cardLabel = one("card-label");
      const writing = all("write");
      const buttons = all("action");
      const stamp = one("stamp");
      const showStamp = stamp !== null && stamp.getClientRects().length > 0;

      gsap.set([label, heading, intro, door, tape, cardLabel, ...writing, ...buttons, showStamp ? stamp : null].filter(Boolean), { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};
      let ready = false;

      /** Ink spatters out from the stamp's rim. */
      const spatter = (count: number) => {
        if (!card || !stamp) return;
        const c = card.getBoundingClientRect();
        const s = stamp.getBoundingClientRect();
        const zoom = card.offsetWidth ? c.width / card.offsetWidth : 1;
        const cx = (s.left + s.width / 2 - c.left) / zoom;
        const cy = (s.top + s.height / 2 - c.top) / zoom;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const size = 2 + Math.random() * 4;
          const bit = document.createElement("span");
          Object.assign(bit.style, {
            position: "absolute",
            left: `${cx}px`,
            top: `${cy}px`,
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: "50%",
            background: "rgb(200 52 40 / 0.85)",
            pointerEvents: "none",
          });
          card.appendChild(bit);
          const r0 = s.width / zoom / 2;
          gsap.fromTo(
            bit,
            { x: Math.cos(a) * r0 * 0.8, y: Math.sin(a) * r0 * 0.8, scale: 0.4 },
            {
              x: Math.cos(a) * (r0 + 10 + Math.random() * 22),
              y: Math.sin(a) * (r0 + 10 + Math.random() * 22),
              scale: 1,
              duration: 0.35,
              ease: "power3.out",
              onComplete: () => void gsap.to(bit, { opacity: 0, duration: 0.8, delay: 0.5, onComplete: () => bit.remove() }),
            },
          );
        }
      };

      /** The stamp comes down (from `from`), the card jolts, ink spatters. */
      const slam = (tl: gsap.core.Timeline, at: number, from: gsap.TweenVars, dots: number) => {
        if (!stamp) return;
        tl.fromTo(stamp, from, { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.3, ease: "power4.in" }, at);
        if (card) tl.to(card, { keyframes: { y: [0, 5, -2, 0], scaleY: [1, 0.985, 1.005, 1] }, duration: 0.35, ease: "sine.out", force2D: true }, at + 0.3);
        tl.call(() => spatter(dots), [], at + 0.3);
        tl.fromTo(stamp, { "--ring": 0 }, { "--ring": 1, duration: 0.6, ease: "power2.out" }, at + 0.3);
      };

      const build = contextSafe(() => {
        /* ---------------- the copy: signed in ink ---------------- */
        if (copy) {
          const splits: SplitText[] = [];
          const trigger = { trigger: copy, start: "top 80%", once: true };
          const tl = gsap.timeline({ scrollTrigger: trigger, defaults: { ease: "power3.out" } });
          if (label) {
            tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0);
            const plane = label.querySelector("img");
            if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, trigger);
          }
          let at = 0.2;
          if (heading) {
            const s = SplitText.create(heading, { type: "words", aria: "auto" });
            splits.push(s);
            gsap.set(heading, { autoAlpha: 1 });
            s.words.forEach((w) => {
              const d = gsap.utils.clamp(0.18, 0.45, (w as HTMLElement).offsetWidth / 260);
              tl.fromTo(w, { clipPath: UNINKED }, { clipPath: INKED, duration: d, ease: "power1.inOut" }, at);
              at += d * 0.85;
            });
          }
          if (intro) {
            const s = SplitText.create(intro, { type: "lines", mask: "lines", aria: "auto" });
            splits.push(s);
            gsap.set(intro, { autoAlpha: 1 });
            tl.from(s.lines, { yPercent: 105, skewY: 4, duration: 0.8, stagger: 0.09 }, 0.6);
          }
          tl.add(
            () => {
              splits.forEach((x) => x.revert());
              gsap.set([label, heading, intro].filter(Boolean), { clearProps: "transform,opacity,visibility" });
              underline();
            },
            Math.max(at, 1.2),
          );
        }

        /* ---------------- the pass is printed, typed and stamped ---------------- */
        if (door) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: door, start: "top 82%", once: true } });

          // fed out of a slot under it, a line at a time
          tl.fromTo(
            door,
            { autoAlpha: 1, clipPath: "inset(0% -10% 100% -10%)", y: -40 },
            { clipPath: "inset(0% -10% -10% -10%)", y: 0, duration: 1.2, ease: "steps(16)" },
            0,
          )
            .fromTo(door, { rotation: 3.5 }, { rotation: 0, duration: 1, ease: "elastic.out(1.2, 0.35)", force2D: true }, 1.2)
            .set(door, { clearProps: "clipPath" }, 1.25);
          if (tape) tl.fromTo(tape, { autoAlpha: 0, scale: 1.7, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.6)" }, 1.3);

          let at = 1.5;
          const type = (el: HTMLElement, each: number) => {
            const s = SplitText.create(el, { type: "chars", aria: "auto" });
            splits.push(s);
            gsap.set(el, { autoAlpha: 1 });
            tl.fromTo(s.chars, { autoAlpha: 0, y: -3 }, { autoAlpha: 1, y: 0, duration: 0.05, stagger: each, ease: "none" }, at);
            at += s.chars.length * each + 0.08;
          };
          if (cardLabel) type(cardLabel, 0.03);
          writing.forEach((el) => type(el, 0.022));
          if (buttons.length) {
            tl.fromTo(
              buttons,
              { autoAlpha: 0, scaleX: 0.2, transformOrigin: "0% 50%" },
              { autoAlpha: 1, scaleX: 1, duration: 0.5, ease: "back.out(2)", stagger: 0.12 },
              Math.max(2.2, at - 1),
            );
          }
          if (showStamp) slam(tl, at + 0.2, { autoAlpha: 0, scale: 2.6, rotation: -35, y: -30, transformOrigin: "50% 50%" }, 14);

          tl.add(() => {
            splits.forEach((x) => x.revert());
            gsap.set([door, tape, cardLabel, ...writing, ...buttons, card].filter(Boolean), { clearProps: "transform,opacity,visibility" });
            ready = true;
          });
        }
      });

      /** A hand-drawn ink stroke under the highlight, drawn left to right. */
      const underline = contextSafe(() => {
        const hl = heading?.querySelector<HTMLElement>(".text-brand-red");
        if (!hl) return;
        hl.style.position = "relative";
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 200 14");
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("aria-hidden", "true");
        Object.assign(svg.style, {
          position: "absolute",
          left: "-2%",
          bottom: "-0.12em",
          width: "104%",
          height: "0.32em",
          overflow: "visible",
          pointerEvents: "none",
        });
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", "M2 9 C 40 4, 80 12, 120 6 S 178 4, 198 8");
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "currentColor");
        path.setAttribute("stroke-width", "3.2");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("vector-effect", "non-scaling-stroke");
        svg.appendChild(path);
        hl.appendChild(svg);
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { attr: { "stroke-dasharray": len, "stroke-dashoffset": len } },
          { attr: { "stroke-dashoffset": 0 }, duration: 0.7, ease: "power2.inOut" },
        );
        cleanups.push(() => svg.remove());
      });

      /* ---------------- hover: the pass leans after the pointer, and is stamped again ---------------- */
      if (door && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const enter = contextSafe(() => {
          if (!ready) return;
          gsap.to(door, { y: -6, duration: 0.4, ease: "power3.out", force2D: true, overwrite: "auto" });
          if (showStamp && stamp) {
            const tl = gsap.timeline();
            tl.to(stamp, { y: -26, scale: 1.25, rotation: -8, duration: 0.22, ease: "power2.out" });
            slam(tl, 0.24, { y: -26, scale: 1.25, rotation: -8 }, 8);
          }
        });
        const move = contextSafe((e: PointerEvent) => {
          if (!ready) return;
          const b = door.getBoundingClientRect();
          const t = (e.clientX - b.left) / b.width - 0.5;
          gsap.to(door, { rotation: t * 2.4, duration: 0.5, ease: "power2.out", force2D: true, overwrite: "auto" });
        });
        const leave = contextSafe(() => {
          if (!ready) return;
          gsap.to(door, { y: 0, rotation: 0, duration: 1, ease: "elastic.out(1, 0.45)", force2D: true, overwrite: true, clearProps: "transform" });
        });
        door.addEventListener("pointerenter", enter);
        door.addEventListener("pointermove", move);
        door.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          door.removeEventListener("pointerenter", enter);
          door.removeEventListener("pointermove", move);
          door.removeEventListener("pointerleave", leave);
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
