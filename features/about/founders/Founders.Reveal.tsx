"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The founders' front page <section>, carrying its motion:
 *
 * - Header: the label and intro rise, the headline's words rise in a wave.
 * - The paper: the sheet beneath slides in, then the newspaper lands on the
 *   desk (a slight turn settling to its tilt); the rules draw across, the
 *   masthead's letters are pressed on one by one and the ticker ticks in.
 * - Each story, as it scrolls in: the kicker slides in, the headline's words
 *   rise, the byline opens; the press photo drops and swings under its tape
 *   while the print develops from blank; the paragraphs set in, the red marker
 *   rings its phrase and the pull quote (or fact box) lands with its
 *   highlighter stroke.
 * - Desktop: the photos drift against the page as you scroll (depth).
 *
 * Splits are reverted and inline styles cleared once each part settles.
 * Reduced motion: everything simply shows.
 */
function FoundersReveal({ children, ...props }: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          const all = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => Array.from(scope.querySelectorAll<T>(sel));
          const one = (sel: string, scope: ParentNode = root) => scope.querySelector<HTMLElement>(sel);

          /* header */
          const heads = all("[data-fd-head]");
          const title = one("[data-fd-title]");
          const headSplits: SplitText[] = [];
          const head = gsap.timeline({
            scrollTrigger: { trigger: root, start: "top 78%", once: true, refreshPriority: -1 },
            onComplete: () => {
              headSplits.forEach((s) => s.revert());
              gsap.set([...heads, title].filter(Boolean), { clearProps: "transform,opacity,visibility" });
            },
          });
          if (heads.length) head.fromTo(heads, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.15, ease: "power3.out" }, 0);
          if (title) {
            const s = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });
            headSplits.push(s);
            head.from(s.words, { yPercent: 115, rotation: 3, duration: 0.9, stagger: 0.05, ease: "power3.out" }, 0.1);
          }

          /* the newspaper landing on the desk */
          const paper = one("[data-fd-paper]");
          const under = one("[data-fd-under]");
          const rules = all("[data-fd-rule]");
          const letters = all("[data-fd-letter]");
          const ticker = all("[data-fd-ticker] > li");
          if (paper) {
            const land = gsap.timeline({
              scrollTrigger: { trigger: paper, start: "top 85%", once: true, refreshPriority: -1 },
              onComplete: () => gsap.set([paper, under, ...rules, ...letters, ...ticker].filter(Boolean), { clearProps: "transform,opacity,visibility,transformOrigin" }),
            });
            if (under) land.fromTo(under, { autoAlpha: 0, x: 40, y: 50, rotation: 4 }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: 0.9, ease: "power3.out" }, 0);
            land.fromTo(
              paper,
              { autoAlpha: 0, y: 90, rotation: -3.5, scale: 0.96, transformOrigin: "50% 100%" },
              { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "expo.out" },
              0.1,
            );
            if (rules.length) land.fromTo(rules, { scaleX: 0, transformOrigin: "50% 50%" }, { scaleX: 1, duration: 0.8, stagger: 0.08, ease: "power3.inOut" }, 0.45);
            if (letters.length) {
              land.fromTo(
                letters,
                { autoAlpha: 0, y: -26, scale: 1.4 },
                { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.045, ease: "back.out(2.4)" },
                0.6,
              );
            }
            if (ticker.length) land.fromTo(ticker, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.1, ease: "power2.out" }, ">-0.2");
          }

          /* each story */
          all("[data-fd-story]").forEach((story, i) => {
            const kicker = one("[data-fd-kicker]", story);
            const headline = one("[data-fd-headline]", story);
            const byline = one("[data-fd-byline]", story);
            const photo = one("[data-fd-photo]", story);
            /* the print itself (it drops in); the figure around it carries the parallax, so the two never fight */
            const card = (photo?.firstElementChild as HTMLElement | null) ?? null;
            const develop = one("[data-fd-develop]", story);
            const tape = one("[data-fd-tape]", story);
            const paras = all("[data-fd-para]", story);
            const rings = all<SVGPathElement>("[data-fd-ring]", story);
            const quote = one("[data-fd-quote]", story);
            const mark = one("[data-fd-mark]", story);
            const splits: SplitText[] = [];
            const swing = i % 2 === 0 ? -1 : 1;

            const tl = gsap.timeline({
              scrollTrigger: { trigger: story, start: "top 80%", once: true, refreshPriority: -1 },
              onComplete: () => {
                splits.forEach((s) => s.revert());
                gsap.set([kicker, headline, byline, card, develop, tape, ...paras, quote].filter(Boolean), {
                  clearProps: "transform,opacity,visibility,clipPath,transformOrigin",
                });
                if (mark) gsap.set(mark, { clearProps: "--mark" });
                rings.forEach((r) => gsap.set(r, { clearProps: "strokeDashoffset" }));
              },
            });

            if (kicker) tl.fromTo(kicker, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "power3.out" }, 0);
            let t = 0.15;
            if (headline) {
              const s = SplitText.create(headline, { type: "lines,words", mask: "lines", aria: "auto" });
              splits.push(s);
              tl.from(s.words, { yPercent: 110, duration: 0.85, stagger: 0.06, ease: "power3.out" }, t);
              t += s.words.length * 0.06 + 0.3;
            }
            if (byline) tl.fromTo(byline, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power2.inOut" }, t - 0.2);

            if (card) {
              tl.fromTo(
                card,
                { autoAlpha: 0, y: -70, rotation: 9 * swing, transformOrigin: "50% 0%" },
                { autoAlpha: 1, y: 0, rotation: 0, duration: 1.4, ease: "elastic.out(1, 0.45)" },
                0.25,
              );
              if (tape) tl.fromTo(tape, { autoAlpha: 0, scaleX: 0.2, y: -12 }, { autoAlpha: 1, scaleX: 1, y: 0, duration: 0.45, ease: "back.out(2)" }, 0.75);
              if (develop) tl.fromTo(develop, { opacity: 1 }, { opacity: 0, duration: 1.6, ease: "power1.inOut" }, 0.7);
            }

            if (paras.length) {
              tl.fromTo(
                paras,
                { autoAlpha: 0, y: 26, clipPath: "inset(0 0 100% 0)" },
                { autoAlpha: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.9, stagger: 0.14, ease: "power3.out" },
                t,
              );
            }
            if (rings.length) tl.fromTo(rings, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, ">-0.2");
            if (quote) tl.fromTo(quote, { autoAlpha: 0, y: 24, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.6)" }, ">-0.4");
            if (mark) tl.fromTo(mark, { "--mark": "0%" }, { "--mark": "100%", duration: 0.9, ease: "power2.inOut" }, ">-0.2");

            /* desktop depth: the print drifts against the page */
            if (desktop && photo) {
              gsap.fromTo(
                photo,
                { y: 34 },
                { y: -34, ease: "none", scrollTrigger: { trigger: story, start: "top bottom", end: "bottom top", scrub: 0.6, refreshPriority: -1 } },
              );
            }
          });
        },
      );

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
}

export default FoundersReveal;
