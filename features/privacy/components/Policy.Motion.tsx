"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The policy <section>, carrying its scroll motion:
 *
 * - The contents card is set down beside the sheets.
 * - Each sheet, as it scrolls in: it's slid up onto the wall, tilted, and
 *   settles; the tape is pressed on, the heading's words rise in a wave, the
 *   red rule is drawn and the copy sets in line by line.
 * - Inside a sheet, as each part scrolls in: the highlighter is drawn across
 *   the terms, the checklist's boxes are ticked one after another, the
 *   definition and contact cards are pinned up and swing from their pins,
 *   the cookie tags swing in on their strings, the ink doodles are drawn on
 *   and the closing seal is stamped.
 * - Desktop: each sheet's tape drifts a little against it as you scroll.
 *
 * Hovers are CSS (Policy.Section / Policy.Blocks), on desktops with a mouse.
 * Splits are reverted and inline styles cleared as each part settles.
 * Reduced motion: everything simply shows.
 */
function PolicyMotion({ children, ...props }: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        const all = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => Array.from(scope.querySelectorAll<T>(sel));
        const one = (sel: string, scope: ParentNode = root) => scope.querySelector<HTMLElement>(sel);
        // Plays once (ScrollTrigger's default toggleActions). Not `once: true`: that makes a trigger delete itself as
        // soon as it's passed, and on arriving by a link the page is still scrolled down while these are being set up,
        // so they'd vanish from under ScrollTrigger's own refresh and crash the page.
        const once = (trigger: Element, start = "top 86%") => ({ trigger, start });
        const splits: SplitText[] = [];

        /* the contents card */
        const toc = one("[data-pv-toc]");
        if (toc) {
          gsap.fromTo(
            toc,
            { autoAlpha: 0, x: -40, rotation: -4 },
            { autoAlpha: 1, x: 0, rotation: 0, duration: 1.1, ease: "back.out(1.6)", scrollTrigger: once(root, "top 75%"), clearProps: "transform,translate,rotate,scale,opacity,visibility" },
          );
        }

        /* the sheets */
        all("[data-pv-sheet-card]").forEach((card, i) => {
          const paper = one("[data-pv-paper]", card);
          const tape = one("[data-pv-tape]", card);
          const label = one("[data-pv-label]", card);
          const heading = one("[data-pv-heading]", card);
          const rule = one("[data-pv-rule]", card);
          // the sheet's copy, block by block (rows and cards inside have their own reveals)
          const blocks = all("[data-pv-block]", paper ?? card);

          const split = heading ? SplitText.create(heading, { type: "lines,words", mask: "lines", aria: "auto" }) : null;
          if (split) splits.push(split);

          const tl = gsap.timeline({
            scrollTrigger: once(card, "top 88%"),
            onComplete: () => {
              split?.revert();
              gsap.set([card, label, rule, ...blocks.slice(0, 3)].filter(Boolean), { clearProps: "transform,translate,rotate,scale,opacity,visibility" });
            },
          });
          tl.fromTo(card, { autoAlpha: 0, y: 70, rotation: i % 2 ? 3 : -3 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1, ease: "power3.out" }, 0);
          if (tape) tl.fromTo(tape, { autoAlpha: 0, scaleX: 0.3, y: -16 }, { autoAlpha: 1, scaleX: 1, y: 0, duration: 0.5, ease: "back.out(2.5)" }, 0.35);
          if (label) tl.fromTo(label, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power2.out" }, 0.3);
          if (split) tl.from(split.words, { yPercent: 115, rotation: 2, duration: 0.8, stagger: 0.045, ease: "power3.out" }, 0.35);
          if (rule) tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0.55);
          // the first few blocks set in with the sheet; long sheets reveal the rest as they arrive
          blocks.slice(0, 3).forEach((b, k) => tl.fromTo(b, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.6 + k * 0.1));
          blocks.slice(3).forEach((b) =>
            gsap.fromTo(b, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", scrollTrigger: once(b, "top 90%"), clearProps: "transform,translate,rotate,scale,opacity,visibility" }),
          );

          if (desktop && tape) {
            gsap.fromTo(tape, { yPercent: -18 }, { yPercent: 18, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 0.6 } });
          }
        });

        /* rows inside lists, terms and the routing slip: in one after another */
        const shownRows = new Set<Element>();
        ScrollTrigger.batch(all("[data-pv-row]"), {
          start: "top 90%",
          onEnter: (entered) => {
            // each row only the first time (see `once` above)
            const rows = entered.filter((row) => !shownRows.has(row));
            if (!rows.length) return;
            rows.forEach((row) => shownRows.add(row));
            gsap.fromTo(rows, { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.55, stagger: 0.08, ease: "power3.out", clearProps: "transform,translate,rotate,scale,opacity,visibility" });
          },
        });
        gsap.set(all("[data-pv-row]"), { autoAlpha: 0 });

        /* the highlighter across each term */
        all("[data-pv-mark]").forEach((mark) => {
          gsap.fromTo(mark, { "--mark": "0%" }, { "--mark": "100%", duration: 0.9, ease: "power2.inOut", delay: 0.15, scrollTrigger: once(mark, "top 88%") });
        });

        /* the checklist: each box ticked as it comes in */
        all<SVGPathElement>("[data-pv-tick]").forEach((tick) => {
          gsap.set(tick, { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.to(tick, { strokeDashoffset: 0, duration: 0.5, delay: 0.35, ease: "power2.out", scrollTrigger: once(tick, "top 88%") });
        });

        /* the definition and contact cards: pinned up, swinging from their pins */
        all("[data-pv-defs]").forEach((list) => {
          const items = all("[data-pv-def]", list);
          items.forEach((item, k) => {
            const pin = one("[data-pv-def-pin]", item);
            const card = one("[data-pv-def-card]", item);
            const ink = all<SVGGeometryElement>("[data-pv-draw]", item);
            const col = desktop ? k % 2 : 0;
            const tl = gsap.timeline({
              delay: col * 0.12,
              scrollTrigger: once(item, "top 90%"),
              onComplete: () => {
                gsap.set([pin, card].filter(Boolean), { clearProps: "transform,translate,rotate,scale,opacity,visibility,transformOrigin" });
                gsap.set(ink, { clearProps: "strokeDasharray,strokeDashoffset" });
              },
            });
            if (pin) tl.fromTo(pin, { autoAlpha: 0, y: -40, scale: 1.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(3)" }, 0);
            if (card) {
              tl.fromTo(
                card,
                { autoAlpha: 0, y: -22, rotation: k % 2 ? -10 : 10, transformOrigin: "50% 0%" },
                { autoAlpha: 1, y: 0, rotation: 0, duration: 1.4, ease: "elastic.out(1, 0.45)" },
                0.18,
              );
            }
            if (ink.length) {
              gsap.set(ink, { strokeDasharray: 1, strokeDashoffset: 1 });
              tl.to(ink, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: "power2.inOut" }, 0.5);
            }
          });
        });

        /* the cookie tags: swung in on their strings */
        all("[data-pv-tagcard]").forEach((tag, k) => {
          const body = one("[data-pv-tagcard-body]", tag);
          if (!body) return;
          gsap.fromTo(
            body,
            { autoAlpha: 0, rotation: k % 2 ? 14 : -14, y: -30, transformOrigin: "50% 0%" },
            {
              autoAlpha: 1,
              rotation: 0,
              y: 0,
              duration: 1.6,
              delay: desktop ? k * 0.15 : 0,
              ease: "elastic.out(1, 0.4)",
              scrollTrigger: once(tag, "top 90%"),
              clearProps: "transform,translate,rotate,scale,opacity,visibility,transformOrigin",
            },
          );
        });

        /* the closing seal, stamped */
        const seal = one("[data-pv-seal]");
        if (seal) {
          gsap.fromTo(
            seal,
            { autoAlpha: 0, scale: 2.2, rotation: -40 },
            { autoAlpha: 0.8, scale: 1, rotation: 0, duration: 0.45, ease: "power4.in", scrollTrigger: once(seal, "top 92%"), clearProps: "transform,translate,rotate,scale" },
          );
        }

        return () => splits.forEach((s) => s.revert());
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
}

export default PolicyMotion;
