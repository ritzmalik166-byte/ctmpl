"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { floorHref, floors } from "../constants/floors";
import { headerParts, revealHeader, settleHeader } from "./header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Seconds the floor display spends on each floor while the lift travels. */
const PER_FLOOR = 0.2;
/** The lit call-button glow. */
const GLOW = "0 0 0 3px rgb(201 164 114 / 0.55), 0 0 18px 4px rgb(255 214 150 / 0.55)";
const NO_GLOW = "0 0 0 0px rgb(201 164 114 / 0), 0 0 0px 0px rgb(255 214 150 / 0)";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Service floor · Take the lift: the directory board is inside the lift.
 *
 * Entrance, once, as the board scrolls into view:
 *  1. the header: label and plane, headline words in a wave;
 *  2. the board rises into place behind closed brass lift doors; the floor
 *     display above it counts up from 01 to this floor, its arrow blinking;
 *  3. "ding": the display flashes, a line of light shows at the doors' seam,
 *     and the doors slide open, the plates behind easing forward as they're
 *     uncovered, from the middle out;
 *  4. a light sweeps up the call buttons, floor by floor, and comes to rest on
 *     this floor's plate, which keeps a slow, warm glow.
 *
 * Hovering, once the doors are open (mouse only):
 *  - over the board, the doors twitch in from the edges with a brass glint,
 *    as if they're trying to close, and slide back when you leave;
 *  - over a floor, its plate lifts and the display previews it: the number
 *    rolls to that floor and the arrow points up or down, blinking; leaving
 *    rolls it back to this floor.
 *
 * Taking the lift: clicking another floor (a plain click) closes the doors,
 * the display counts up or down to that floor, and only then does the page
 * change. Ctrl/⌘/middle clicks open a new tab as usual.
 *
 * Waits for fonts and the welcome gateway. With reduced motion the doors stay
 * open and links behave normally.
 */
export function useElevatorReveal<T extends HTMLElement = HTMLElement>(current: number) {
  const ref = useRef<T>(null);
  const router = useRouter();

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-lift="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-lift="${name}"]`, root);

      const header = headerParts(root);
      const board = one("board");
      const doorL = one("door-left");
      const doorR = one("door-right");
      const seam = one("seam");
      const display = one("display");
      const digits = one("digits");
      const arrow = one("arrow");
      const plates = all("plate");
      const buttons = all("button");
      const here = plates.findIndex((p) => p.dataset.here === "true");
      if (!board || !doorL || !doorR || !digits) return;

      // the doors start shut (they're invisible in the markup, so without script the board is open)
      gsap.set([doorL, doorR], { autoAlpha: 1, xPercent: 0 });
      gsap.set([header.label, header.heading, header.lead, board, display].filter(Boolean), { autoAlpha: 0 });
      if (seam) gsap.set(seam, { autoAlpha: 0, scaleY: 0.2 });
      digits.textContent = pad(1);

      let busy = false;
      let ready = false;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      let stopWaiting = () => {};

      /** The display counts from one floor to another, the arrow pointing the way and blinking. */
      const travel = (tl: gsap.core.Timeline, from: number, to: number, at: number) => {
        const step = to >= from ? 1 : -1;
        if (arrow) {
          tl.set(arrow, { rotation: step > 0 ? 0 : 180 }, at);
          tl.fromTo(arrow, { opacity: 1 }, { opacity: 0.25, duration: 0.18, repeat: Math.max(1, Math.abs(to - from) * 2 - 1), yoyo: true, ease: "steps(1)" }, at);
        }
        for (let f = from + step, i = 1; step > 0 ? f <= to : f >= to; f += step, i++) {
          const floor = f;
          tl.call(() => void (digits.textContent = pad(floor)), undefined, at + i * PER_FLOOR);
          // each new number rolls in from the direction of travel
          tl.fromTo(digits, { yPercent: 60 * step, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: PER_FLOOR * 0.8, ease: "power2.out" }, at + i * PER_FLOOR);
        }
        return at + Math.abs(to - from) * PER_FLOOR + PER_FLOOR;
      };

      /** "Ding": the display flashes and the seam lights. */
      const ding = (tl: gsap.core.Timeline, at: number) => {
        if (display) tl.fromTo(display, { boxShadow: GLOW, scale: 1.08 }, { boxShadow: "0 0 0 0 rgb(0 0 0 / 0)", scale: 1, duration: 0.6, ease: "power2.out" }, at);
        if (arrow) tl.to(arrow, { opacity: 1, duration: 0.05 }, at);
        if (seam) tl.to(seam, { autoAlpha: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }, at);
      };

      /** This floor's call button keeps a slow, warm glow. */
      const glowHere = contextSafe(() => {
        const btn = buttons[here];
        if (!btn) return;
        const pulse = gsap.fromTo(btn, { boxShadow: NO_GLOW }, { boxShadow: GLOW, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
        ScrollTrigger.create({ trigger: board, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? pulse.play() : pulse.pause()) });
        if (ScrollTrigger.isInViewport(board)) pulse.play();
      });

      const build = contextSafe(() => {
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        headTl.add(() => settleHeader(header, headSplits));

        const tl = gsap.timeline({ scrollTrigger: { trigger: board, start: "top 82%", once: true } });
        tl.fromTo(board, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0);
        if (display) tl.fromTo(display, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.35);

        // the lift comes up to this floor
        const arrived = travel(tl, 1, current, 0.7);
        ding(tl, arrived);

        // the doors part
        const open = arrived + 0.35;
        tl.to(doorL, { xPercent: -101, duration: 1.15, ease: "power3.inOut" }, open)
          .to(doorR, { xPercent: 101, duration: 1.15, ease: "power3.inOut" }, open);
        if (seam) tl.to(seam, { autoAlpha: 0, scaleX: 6, duration: 0.5, ease: "power2.in" }, open);
        tl.fromTo(
          plates,
          { scale: 0.93, autoAlpha: 0.35 },
          { scale: 1, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: { each: 0.06, from: "center" } },
          open + 0.2,
        );

        // a light sweeps up the call buttons and settles on this floor
        const sweep = open + 1.05;
        buttons.forEach((btn, i) => {
          tl.fromTo(btn, { boxShadow: NO_GLOW, scale: 1 }, { boxShadow: GLOW, scale: 1.18, duration: 0.14, ease: "power2.out" }, sweep + i * 0.09);
          if (i !== here) tl.to(btn, { boxShadow: NO_GLOW, scale: 1, duration: 0.35, ease: "power2.in" }, sweep + i * 0.09 + 0.14);
        });
        if (here >= 0) {
          const btn = buttons[here];
          const plate = plates[here];
          const at = sweep + buttons.length * 0.09 + 0.1;
          tl.to(btn, { scale: 1, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, at);
          if (plate) tl.fromTo(plate, { y: 0 }, { keyframes: { y: [-8, 0] }, duration: 0.6, ease: "power2.out" }, at);
        }
        tl.add(() => {
          gsap.set([board, display, ...plates, ...buttons].filter(Boolean), { clearProps: "transform,opacity,visibility,boxShadow" });
          glowHere();
          ready = true;
        });
      });

      /* ---------------- taking the lift: doors close, the display counts, then the page changes ---------------- */
      const onClick = contextSafe((e: MouseEvent) => {
        const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-lift="plate"]');
        if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        // only floors of this building (the link's own href is never trusted as-is)
        const floor = floors.find((f) => f.number === Number(link.dataset.floor));
        if (!floor) return;
        const target = floor.number;
        e.preventDefault();
        if (busy) return;
        busy = true;
        gsap.killTweensOf([doorL, doorR, digits, arrow].filter(Boolean));

        const tl = gsap.timeline({ onComplete: () => router.push(floorHref(floor.slug)) });
        const btn = link.querySelector('[data-lift="button"]');
        if (btn) tl.fromTo(btn, { scale: 0.85, boxShadow: GLOW }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 0);
        tl.to(doorL, { xPercent: 0, duration: 0.75, ease: "power3.inOut" }, 0.1).to(doorR, { xPercent: 0, duration: 0.75, ease: "power3.inOut" }, 0.1);
        if (seam) tl.fromTo(seam, { autoAlpha: 0, scaleX: 1, scaleY: 0.2 }, { autoAlpha: 0.8, scaleY: 1, duration: 0.25 }, 0.8);
        const arrived = travel(tl, current, target, 0.85);
        ding(tl, arrived);
        tl.to({}, { duration: 0.25 });
      });
      board.addEventListener("click", onClick);

      /* ---------------- hover: the doors twitch, the display previews a floor ---------------- */
      const hoverOff: (() => void)[] = [];
      const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
        el.addEventListener(type, fn);
        hoverOff.push(() => el.removeEventListener(type, fn));
      };
      if (canHover) {
        const glint = "inset -6px 0 10px -4px rgb(255 214 150 / 0.7)";
        on(board, "pointerenter", contextSafe(() => {
          if (!ready || busy) return;
          gsap.to(doorL, { xPercent: -96.5, boxShadow: glint, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
          gsap.to(doorR, { xPercent: 96.5, boxShadow: glint.replace("-6px", "6px"), duration: 0.9, ease: "elastic.out(1, 0.35)", delay: 0.05, overwrite: "auto" });
        }));
        on(board, "pointerleave", contextSafe(() => {
          if (!ready || busy) return;
          gsap.to([doorL, doorR], { xPercent: (i) => (i ? 101 : -101), boxShadow: "inset 0 0 0 0 rgb(0 0 0 / 0)", duration: 0.5, ease: "power3.out", overwrite: "auto" });
        }));

        /** Rolls the display to a floor, the arrow pointing the way (blinking while it shows a preview). */
        let blink: gsap.core.Tween | null = null;
        const preview = (to: number) => {
          const step = to === current ? 0 : to > current ? 1 : -1;
          digits.textContent = pad(to);
          gsap.fromTo(digits, { yPercent: (step || 1) * 70, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
          blink?.kill();
          if (arrow) {
            gsap.to(arrow, { rotation: step < 0 ? 180 : 0, duration: 0.3, ease: "back.out(2)" });
            gsap.set(arrow, { opacity: 1 });
            if (step) blink = gsap.to(arrow, { opacity: 0.25, duration: 0.3, repeat: -1, yoyo: true, ease: "steps(1)" });
          }
        };
        plates.forEach((plate) => {
          if (plate.dataset.here === "true") return;
          const to = Number(plate.dataset.floor);
          on(plate, "pointerenter", contextSafe(() => {
            if (!ready || busy) return;
            preview(to);
            gsap.to(plate, { y: -5, duration: 0.35, ease: "power3.out", overwrite: "auto" });
          }));
          on(plate, "pointerleave", contextSafe(() => {
            gsap.to(plate, { y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
            if (!ready || busy) return;
            preview(current);
          }));
        });
      }

      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => {
        stopWaiting();
        board.removeEventListener("click", onClick);
        hoverOff.forEach((fn) => fn());
      };
    },
    { scope: ref, dependencies: [current, router] },
  );

  return ref;
}
