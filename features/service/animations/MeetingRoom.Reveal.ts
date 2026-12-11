"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const UNWRITTEN = "inset(-30% 100% -30% -2%)";
const WRITTEN = "inset(-30% -3% -30% -2%)";

/**
 * "Have a brief? The meeting room is free." The green card is the meeting
 * room's door, and its sign is about to flip to yours.
 *
 * Entrance, once, as the section scrolls into view:
 *  1. the label rises and its paper plane flies in; the headline's words rise
 *     in a wave, then "meeting room" flips over like a door sign;
 *  2. the card swings open towards you like a door on its hinge (left edge)
 *     and the tape is pressed on;
 *  3. its details are chalked onto the green board, left to right, with chalk
 *     dust falling from the stick: the label is typed, then the phone
 *     numbers, the email and the address are written; the buttons pop on;
 *  4. the "FREE" sign drops onto its string, swings, and teases a flip to
 *     "YOURS" before turning back; it then sways gently while on screen.
 *
 * Hovering the card (mouse): the door lifts a touch and the sign flips to
 * "YOURS"; leaving turns it back. Hover motion is kept flat (2D) and cleared
 * when it ends: 3D transforms make the browser draw the card's text as a
 * blurred bitmap.
 *
 * Waits for fonts and the welcome gateway; splits are undone and styles
 * cleared once played. With reduced motion everything is simply there.
 */
export function useMeetingRoomReveal<T extends HTMLElement = HTMLElement>() {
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
      const sign = one("sign");
      const flip = one("flip");
      const front = one("front");
      const back = one("back");
      const showSign = sign !== null && sign.getClientRects().length > 0;

      const hidden = [label, heading, intro, door, tape, cardLabel, ...writing, ...buttons, showSign ? sign : null].filter(
        (el): el is HTMLElement => el !== null,
      );
      gsap.set(hidden, { autoAlpha: 0 });

      let ready = false;
      let flipTl: gsap.core.Timeline | null = null;

      /**
       * Flips the sign flat: it narrows to its edge, the other face is swapped
       * in, and it opens out again with a little overshoot. Ends untransformed,
       * so the sign's text stays crisp.
       */
      const flipSign = (toBack: boolean, tl?: gsap.core.Timeline, at?: number) => {
        if (!flip || !front || !back) return;
        const t = tl ?? gsap.timeline();
        t.to(flip, { scaleX: 0, duration: 0.16, ease: "power2.in", force2D: true }, at)
          .set(front, { autoAlpha: toBack ? 0 : 1 })
          .set(back, { autoAlpha: toBack ? 1 : 0 })
          .to(flip, { scaleX: 1, duration: 0.45, ease: "back.out(2.4)", force2D: true })
          .set(flip, { clearProps: "transform" });
        if (!tl) {
          flipTl?.kill();
          flipTl = t;
        }
      };
      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      /** A pinch of chalk dust falls from the stick's tip. */
      const dust = (x: number, y: number) => {
        if (!card) return;
        const bit = document.createElement("span");
        const size = 1.5 + Math.random() * 2.5;
        Object.assign(bit.style, {
          position: "absolute",
          left: `${x}px`,
          top: `${y}px`,
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          background: "rgb(244 238 222 / 0.85)",
          pointerEvents: "none",
        });
        card.appendChild(bit);
        gsap.to(bit, {
          x: (Math.random() - 0.5) * 18,
          y: 18 + Math.random() * 34,
          opacity: 0,
          duration: 0.7 + Math.random() * 0.6,
          ease: "power1.in",
          onComplete: () => bit.remove(),
        });
      };

      /** Writes `el` on in chalk, left to right, shedding dust at the writing edge. */
      const chalk = (tl: gsap.core.Timeline, el: HTMLElement, at: number, duration: number) => {
        let last = 0;
        tl.fromTo(
          el,
          { autoAlpha: 1, clipPath: UNWRITTEN },
          {
            clipPath: WRITTEN,
            duration,
            ease: "power1.inOut",
            onUpdate: function (this: gsap.core.Tween) {
              const p = this.progress();
              if (!card || p - last < 0.05 || p >= 0.99) return;
              last = p;
              const c = card.getBoundingClientRect();
              const r = el.getBoundingClientRect();
              dust(r.left - c.left + r.width * p, r.top - c.top + r.height * (0.3 + Math.random() * 0.6));
            },
          },
          at,
        );
      };

      /** The sign swings gently on its string while on screen. */
      const sway = contextSafe(() => {
        if (!sign) return;
        const swing = gsap.fromTo(sign, { rotation: -3 }, { rotation: 3, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
        swing.progress(0.5);
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? swing.play() : swing.pause()) });
        if (ScrollTrigger.isInViewport(root)) swing.play();
      });

      const build = contextSafe(() => {
        /* ---------------- left: label, headline (with the sign-flip), intro ---------------- */
        if (copy) {
          const splits: SplitText[] = [];
          const trigger = { trigger: copy, start: "top 80%", once: true };
          const tl = gsap.timeline({ scrollTrigger: trigger, defaults: { ease: "power3.out" } });

          if (label) {
            tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0);
            const plane = label.querySelector("img");
            if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, trigger);
          }
          if (heading) {
            const s = SplitText.create(heading, { type: "words", aria: "auto" });
            splits.push(s);
            gsap.set(heading, { autoAlpha: 1 });
            tl.from(s.words, { autoAlpha: 0, yPercent: 80, rotation: 5, duration: 0.8, stagger: 0.05 }, 0.15);
            const highlight = s.words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
            const at = 0.15 + s.words.length * 0.05 + 0.4;
            if (highlight.length) {
              tl.fromTo(
                highlight,
                { rotationX: 0, transformPerspective: 500, transformOrigin: "50% 50%" },
                { rotationX: 360, duration: 0.9, ease: "back.inOut(1.4)", stagger: 0.12 },
                at,
              );
            }
          }
          if (intro) {
            const s = SplitText.create(intro, { type: "lines", mask: "lines", aria: "auto" });
            splits.push(s);
            gsap.set(intro, { autoAlpha: 1 });
            tl.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.09 }, 0.55);
          }
          tl.add(() => {
            splits.forEach((x) => x.revert());
            gsap.set([label, heading, intro].filter(Boolean), { clearProps: "transform,opacity,visibility" });
          });
        }

        /* ---------------- right: the door swings open, then the board is chalked ---------------- */
        if (door) {
          const splits: SplitText[] = [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: door, start: "top 82%", once: true } });

          tl.fromTo(
            door,
            { autoAlpha: 0, rotationY: -88, transformPerspective: 1400, transformOrigin: "0% 50%" },
            { autoAlpha: 1, rotationY: 0, duration: 1.5, ease: "power3.out" },
            0,
          );
          // a soft swing past and back, as a door settles
          tl.to(door, { keyframes: { rotationY: [4, -1.5, 0] }, duration: 0.8, ease: "sine.inOut" }, 1.2);
          if (tape) tl.fromTo(tape, { autoAlpha: 0, scale: 1.7, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.6)" }, 1.05);

          let at = 1.3;
          if (cardLabel) {
            const s = SplitText.create(cardLabel, { type: "chars", aria: "auto" });
            splits.push(s);
            gsap.set(cardLabel, { autoAlpha: 1 });
            tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.04, ease: "none" }, at);
            at += s.chars.length * 0.04 + 0.1;
          }
          writing.forEach((el) => {
            const duration = gsap.utils.clamp(0.5, 1.1, el.getBoundingClientRect().width / 330);
            chalk(tl, el, at, duration);
            at += duration * 0.75;
          });
          if (buttons.length) {
            tl.fromTo(
              buttons,
              { autoAlpha: 0, scale: 0.6, y: 14 },
              { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(2.2)", stagger: 0.12 },
              Math.max(1.8, at - 0.9),
            );
          }

          if (showSign && sign) {
            const drop = 1.6;
            tl.fromTo(
              sign,
              { autoAlpha: 0, y: -40, rotation: 28, transformOrigin: "50% 0%" },
              { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.in" },
              drop,
            ).to(sign, { rotation: 0, duration: 2, ease: "elastic.out(1.2, 0.25)" }, drop + 0.3);
            const tease = at + 0.3;
            flipSign(true, tl, tease);
            flipSign(false, tl, tease + 1.6);
          }

          tl.add(() => {
            splits.forEach((x) => x.revert());
            gsap.set([door, tape, ...writing, ...buttons].filter(Boolean), { clearProps: "transform,opacity,visibility,clipPath" });
            if (showSign) {
              gsap.set(sign, { clearProps: "opacity,visibility" });
              sway();
            }
            ready = true;
          });
        }
      });

      /* ---------------- hover: the door is nudged ajar and the sign flips to "YOURS" ---------------- */
      if (door && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const enter = contextSafe(() => {
          if (!ready) return;
          gsap.to(door, { y: -6, rotation: 0.8, duration: 0.5, ease: "power3.out", force2D: true, overwrite: "auto" });
          flipSign(true);
        });
        const leave = contextSafe(() => {
          if (!ready) return;
          gsap.to(door, { y: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.5)", force2D: true, overwrite: "auto", clearProps: "transform" });
          flipSign(false);
        });
        door.addEventListener("pointerenter", enter);
        door.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          door.removeEventListener("pointerenter", enter);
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
