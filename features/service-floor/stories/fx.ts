"use client";

import gsap from "gsap";

/**
 * Small, reusable "moments" for the scroll stories' drawings. Mark a piece of
 * a drawing with `data-fx="…"`; its markup is its finished look (so with
 * reduced motion, or before any script, the drawing is complete), `hideFx`
 * puts every marked piece in its starting state, and `playFx` adds their
 * entrances to a timeline, in document order. Transforms, opacity,
 * clip-path and stroke offsets only, so they're cheap inside a scrub.
 *
 *  - draw:    an SVG path (give it pathLength={1} strokeDasharray="1") is drawn on;
 *  - wipe:    revealed left to right;
 *  - wipe-up: revealed bottom to top;
 *  - pop:     pops up from small;
 *  - rise:    rises up and fades in;
 *  - bar:     grows up from its foot;
 *  - fan:     turns out from upright to its resting turn (give the element
 *             `style={{ rotate: "12deg", "--fan": 12 }}`: CSS keeps the finished look);
 *  - away-l / away-r: covers that slide off to the left / right (they start
 *    `invisible` in the markup, as they aren't part of the finished look);
 *  - flash:   a light that blinks on and fades (also starts `invisible`);
 *  - fall:    drops in from above (confetti).
 */
export type Fx = "draw" | "wipe" | "wipe-up" | "pop" | "rise" | "bar" | "fan" | "away-l" | "away-r" | "flash" | "fall";

const marked = (root: ParentNode) => gsap.utils.toArray<HTMLElement | SVGElement>("[data-fx]", root as Element);
const kind = (el: Element) => el.getAttribute("data-fx") as Fx;

/** Puts every marked piece inside `root` in its starting state. */
export function hideFx(root: ParentNode) {
  marked(root).forEach((el) => {
    switch (kind(el)) {
      case "draw":
        gsap.set(el, { strokeDashoffset: 1 });
        break;
      case "wipe":
        gsap.set(el, { clipPath: "inset(-5% 100% -5% 0%)" });
        break;
      case "wipe-up":
        gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
        break;
      case "pop":
        gsap.set(el, { autoAlpha: 0, scale: 0.55, transformOrigin: "50% 50%" });
        break;
      case "rise":
        gsap.set(el, { autoAlpha: 0, y: 18 });
        break;
      case "bar":
        gsap.set(el, { scaleY: 0, transformOrigin: "50% 100%" });
        break;
      case "fan": {
        const turn = parseFloat(getComputedStyle(el).getPropertyValue("--fan")) || 0;
        gsap.set(el, { rotation: -turn, autoAlpha: 0, transformOrigin: "50% 100%" });
        break;
      }
      case "away-l":
      case "away-r":
        gsap.set(el, { autoAlpha: 1, xPercent: 0 });
        break;
      case "flash":
        gsap.set(el, { autoAlpha: 0 });
        break;
      case "fall":
        gsap.set(el, { autoAlpha: 0, y: -60, rotation: -40 });
        break;
    }
  });
}

/**
 * Adds the entrances of every marked piece inside `root` to `tl`, from `at`,
 * spread over `span` (timeline units), in document order.
 */
export function playFx(tl: gsap.core.Timeline, root: ParentNode, at: number, span: number) {
  const els = marked(root);
  if (!els.length) return;
  const each = els.length > 1 ? (span * 0.6) / (els.length - 1) : 0;
  const d = Math.max(0.08, span * 0.4);
  els.forEach((el, i) => {
    const t = at + i * each;
    switch (kind(el)) {
      case "draw":
        tl.to(el, { strokeDashoffset: 0, duration: d, ease: "power1.inOut" }, t);
        break;
      case "wipe":
      case "wipe-up":
        tl.to(el, { clipPath: "inset(-5% 0% -5% 0%)", duration: d, ease: "power2.inOut" }, t);
        break;
      case "pop":
        tl.to(el, { autoAlpha: 1, scale: 1, duration: d * 0.8, ease: "back.out(2.4)" }, t);
        break;
      case "rise":
        tl.to(el, { autoAlpha: 1, y: 0, duration: d * 0.8, ease: "power3.out" }, t);
        break;
      case "bar":
        tl.to(el, { scaleY: 1, duration: d, ease: "power2.out" }, t);
        break;
      case "fan":
        tl.to(el, { rotation: 0, autoAlpha: 1, duration: d, ease: "back.out(1.6)" }, t);
        break;
      case "away-l":
        tl.to(el, { xPercent: -102, duration: d * 1.4, ease: "power2.inOut" }, t);
        break;
      case "away-r":
        tl.to(el, { xPercent: 102, duration: d * 1.4, ease: "power2.inOut" }, t);
        break;
      case "flash":
        tl.to(el, { autoAlpha: 1, duration: d * 0.2 }, t).to(el, { autoAlpha: 0, duration: d * 0.6 }, t + d * 0.25);
        break;
      case "fall":
        tl.to(el, { autoAlpha: 1, y: 0, rotation: 0, duration: d, ease: "bounce.out" }, t);
        break;
    }
  });
}
