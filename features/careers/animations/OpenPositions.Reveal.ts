"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { afterIntro } from "@/lib/helpers/afterIntro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

/** Room under the fixed site header for a stuck brief, and how much of each brief below shows above the next. */
const HEADER = 96;
const PEEK = 18;
/** The highlighter's ink: the lower 60% of a line, in marker yellow. */
const MARKER = "linear-gradient(transparent 40%, rgb(247 205 92 / 0.62) 40%)";

/**
 * Careers · 02 Open positions, a hiring board coming to life.
 *
 *  1. Header (once, on entering): the label's paper plane glides in and its
 *     words type out; the headline's letters flip down one by one like a
 *     departure board ("Desks open right now"); a highlighter sweeps each line
 *     of the lead as it appears, then the ink dries away.
 *  2. The role tiles: each pin is pushed into the wall, then its paper drops
 *     onto it and swings on the pin until it settles; the count is written in.
 *  3. The briefs stack: each one sticks under the header while the next slides
 *     up over it, and the one being covered sinks back, tilts and darkens
 *     (scrubbed with the scroll). A brief taller than the screen sticks by its
 *     bottom edge, so every line can still be read.
 *  4. Each brief, as it arrives: its tape is pressed on and the card unrolls
 *     from it, the minus badge spins in, the meta types out, the title
 *     scrambles into place like a ticker, the copy prints line by line, the
 *     facts flip down and "Apply now" lands like a rubber stamp.
 *
 * Waits for fonts and the welcome gateway. Reduced motion: no motion and no
 * stacking, everything simply there.
 */
export function useOpenPositionsReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const all = (name: string, scope: ParentNode = root) => gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(`[data-op="${name}"]`));
      const one = (name: string, scope: ParentNode = root) => scope.querySelector<HTMLElement>(`[data-op="${name}"]`);

      const label = one("label");
      const plane = label?.querySelector("img") ?? null;
      const heading = one("heading");
      const lead = one("lead");
      const roles = all("role");
      const slots = all("slot");
      const cards = slots.map((slot) => one("card", slot)!);

      /* ---------------- hidden until each part plays ---------------- */
      gsap.set([label, heading, lead].filter(Boolean), { autoAlpha: 0 });
      roles.forEach((role) => gsap.set([one("pin", role), one("paper", role)], { autoAlpha: 0 }));
      cards.forEach((card) => {
        gsap.set(card, { clipPath: "inset(-24px -24px 100% -24px round 10px)" });
        gsap.set([one("tape", card), one("badge", card), one("meta", card), one("title", card), one("stamp", card), ...all("fact", card)], { autoAlpha: 0 });
        gsap.set(all("print", card), { clipPath: "inset(0 0 100% 0)" });
      });

      /* ---------------- 3 · the stack ---------------- */
      const tops: number[] = [];
      const place = () => {
        slots.forEach((slot, i) => {
          const card = cards[i];
          const box = slot.getBoundingClientRect();
          // the about layout zooms the column between lg and xl: sticky `top` is in the zoomed px
          const zoom = slot.offsetHeight ? box.height / slot.offsetHeight : 1;
          const top = Math.min(HEADER + i * PEEK, window.innerHeight - box.height - 20);
          tops[i] = top;
          slot.style.position = "sticky";
          slot.style.top = `${top / zoom}px`;
          // a card sinks back about the part of it still on screen
          gsap.set(card, { transformOrigin: `50% ${Math.max(0, -top) / zoom}px` });
        });
      };
      place();
      ScrollTrigger.addEventListener("refreshInit", place);

      cards.slice(0, -1).forEach((card, i) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: slots[i + 1],
              start: "top bottom",
              end: () => `top ${tops[i + 1]}px`,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          })
          .to(card, { scale: 0.9, rotation: i % 2 ? 1.5 : -1.5, y: -12, ease: "none" }, 0)
          .to(one("shade", card), { opacity: 0.16, ease: "none" }, 0);
      });

      /* ---------------- 1 & 2 · header and role tiles ---------------- */
      let stopWaiting = () => {};
      const splits: SplitText[] = [];

      const buildHeader = () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 72%", once: true } });

        if (label) {
          const words = new SplitText(one("label-text", label) ?? label, { type: "chars" });
          splits.push(words);
          tl.set(label, { autoAlpha: 1 }, 0).from(words.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.045, ease: "none" }, 0.35);
          if (plane) {
            tl.fromTo(
              plane,
              { x: -90, y: 46, rotation: -38, autoAlpha: 0 },
              { keyframes: { x: [-90, -30, 6, 0], y: [46, -14, -4, 0], rotation: [-38, -10, 8, 0] }, autoAlpha: 1, duration: 0.9, ease: "power1.out" },
              0,
            );
          }
        }

        if (heading) {
          const flap = new SplitText(heading, { type: "words,chars", wordsClass: "whitespace-nowrap" });
          splits.push(flap);
          tl.set(heading, { autoAlpha: 1 }, 0.2).fromTo(
            flap.chars,
            { rotationX: -96, transformOrigin: "50% 0%", transformPerspective: 420, autoAlpha: 0 },
            { rotationX: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(2.2)", stagger: 0.032 },
            0.2,
          );
        }

        if (lead) {
          const lines = new SplitText(lead, { type: "lines" });
          splits.push(lines);
          // each line shrinks to its text, so the marker stops where the words do
          gsap.set(lines.lines, {
            display: "table",
            backgroundImage: MARKER,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "0% 100%",
            backgroundSize: "0% 100%",
            clipPath: "inset(-2px 100% -2px 0)",
          });
          tl.set(lead, { autoAlpha: 1 }, 0.55)
            .to(lines.lines, { backgroundSize: "100% 100%", clipPath: "inset(-2px 0% -2px 0)", duration: 0.55, ease: "power2.inOut", stagger: 0.32 }, 0.55)
            .to(lines.lines, { backgroundSize: "100% 0%", duration: 0.6, ease: "power2.in", stagger: 0.12 }, `>+0.35`);
        }

        roles.forEach((role, i) => {
          const pin = one("pin", role);
          const paper = one("paper", role);
          const count = one("count", role);
          const at = 0.7 + i * 0.24;
          const swing = i % 2 ? -26 : 26;
          tl.fromTo(pin, { autoAlpha: 0, scale: 2.8, y: -26 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.26, ease: "power3.in" }, at)
            .fromTo(
              paper,
              { autoAlpha: 0, y: -60, rotation: swing, transformOrigin: "50% 7px" },
              { autoAlpha: 1, y: 0, duration: 0.32, ease: "power2.in" },
              at + 0.22,
            )
            // it swings on the pin and settles
            .to(paper, { rotation: 0, duration: 1.6, ease: "elastic.out(1.15, 0.26)" }, at + 0.46)
            .fromTo(count, { clipPath: "inset(-6px 100% -6px -4px)" }, { clipPath: "inset(-6px -4px -6px -4px)", duration: 0.75, ease: "power1.inOut" }, at + 0.7);
        });

        tl.add(() => {
          splits.splice(0).forEach((s) => s.revert());
          gsap.set([plane, ...roles.flatMap((r) => [one("pin", r), one("paper", r), one("count", r)])].filter(Boolean), { clearProps: "transform,clipPath" });
        });
      };

      /* ---------------- 4 · each brief arriving ---------------- */
      const buildCard = (card: HTMLElement) => {
        const tape = one("tape", card);
        const badge = one("badge", card);
        const meta = one("meta", card);
        const title = one("title", card);
        const prints = all("print", card);
        const dots = all("dot", card);
        const facts = all("fact", card);
        const stamp = one("stamp", card);
        const typed = meta ? new SplitText(meta, { type: "chars" }) : null;
        const titleText = title?.textContent ?? "";

        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 82%", once: true } });
        tl.fromTo(tape, { autoAlpha: 0, scaleX: 0, transformOrigin: "0% 50%" }, { autoAlpha: 1, scaleX: 1, duration: 0.32, ease: "power2.out" }, 0)
          .fromTo(
            card,
            { clipPath: "inset(-24px -24px 100% -24px round 10px)", rotationX: -10, transformPerspective: 1600 },
            { clipPath: "inset(-24px -24px -48px -24px round 10px)", rotationX: 0, duration: 1, ease: "power3.inOut" },
            0.22,
          )
          .fromTo(badge, { autoAlpha: 0, scale: 0, rotation: -200 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.4)" }, 0.75);
        if (meta && typed) tl.set(meta, { autoAlpha: 1 }, 0.5).from(typed.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.028, ease: "none" }, 0.5);
        if (title) {
          tl.set(title, { autoAlpha: 1 }, 0.62).to(
            title,
            { scrambleText: { text: titleText, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", revealDelay: 0.25, speed: 0.7 }, duration: 1.15, ease: "none" },
            0.62,
          );
        }
        // the copy prints line by line, like a dot-matrix printer feeding the sheet
        let at = 0.95;
        prints.forEach((el) => {
          const lineH = parseFloat(getComputedStyle(el).lineHeight) || 24;
          const lines = Math.max(1, Math.round(el.offsetHeight / lineH));
          const dur = 0.08 * lines + 0.06;
          tl.to(el, { clipPath: "inset(0 0 -4px 0)", duration: dur, ease: `steps(${lines})` }, at);
          at += Math.min(dur, 0.22);
        });
        tl.from(dots, { scale: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.08 }, 1.1)
          .fromTo(
            facts,
            { autoAlpha: 0, rotationX: -90, transformOrigin: "50% 0%", transformPerspective: 500 },
            { autoAlpha: 1, rotationX: 0, duration: 0.55, ease: "back.out(2)", stagger: 0.12 },
            Math.min(at, 2.2),
          )
          .fromTo(
            stamp,
            { autoAlpha: 0, scale: 2.3, rotation: -14 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.3, ease: "power4.in" },
            Math.min(at, 2.2) + 0.45,
          )
          // the thud
          .to(card, { keyframes: { x: [0, -3, 2.5, -1, 0] }, duration: 0.22, ease: "none" }, ">")
          .add(() => {
            typed?.revert();
            gsap.set([tape, badge, stamp, ...prints, ...facts, ...dots].filter(Boolean), { clearProps: "clipPath,transform" });
            // the card keeps the stack's scale and tilt: only its own entrance props go
            gsap.set(card, { clearProps: "clipPath", x: 0, rotationX: 0, transformPerspective: 0 });
          });
      };

      const build = contextSafe(() => {
        buildHeader();
        cards.forEach(buildCard);
        ScrollTrigger.refresh();
      });
      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });

      return () => {
        stopWaiting();
        ScrollTrigger.removeEventListener("refreshInit", place);
        slots.forEach((slot) => {
          slot.style.position = "";
          slot.style.top = "";
        });
      };
    },
    { scope: ref },
  );

  return ref;
}
