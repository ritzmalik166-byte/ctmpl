"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The single post's motion, on its whole page:
 *  - hero: the breadcrumb and category tag rise, the title's words lift in line
 *    by line, the meta strip types along, and the cover photo drops onto the
 *    wall and swings to rest under its tape;
 *  - story: paragraphs, headings, quotes and pictures rise softly as they come
 *    into view (each once), headings get a red underline drawn in;
 *  - side: the clipboard and the cards slide in from the right; share buttons pop;
 *  - "Keep reading": the cards are dealt onto the wall one by one.
 * Everything settles back to plain CSS afterwards. Reduced motion: nothing moves.
 */
export function PostReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", (self) => {
        const q = gsap.utils.selector(root);
        const has = (els: Element[]) => els.length > 0;

        const heroBits = q("[data-hero-in]");
        const title = q("[data-hero-title]")[0];
        const cover = q("[data-hero-cover]");
        const story = q("[data-story] > *").filter((el) => !el.matches("script, style"));
        const side = q("[data-side-card], [data-enquiry], [data-toc]");
        const related = q("[data-related-card]");

        // hidden before the first paint, shown by the animations below
        if (has(heroBits)) gsap.set(heroBits, { autoAlpha: 0, y: 18 });
        if (title) gsap.set(title, { autoAlpha: 0 });
        if (has(cover)) gsap.set(cover, { autoAlpha: 0, y: -60, rotation: -7, transformOrigin: "50% 0%" });
        if (has(side)) gsap.set(side, { autoAlpha: 0, x: 40 });
        if (has(story)) gsap.set(story, { autoAlpha: 0, y: 26 });
        if (has(related)) gsap.set(related, { autoAlpha: 0, y: 50, rotation: (i: number) => (i % 2 ? 4 : -4) });

        let split: SplitText | null = null;
        const stop = afterIntro(() =>
          self.add(() => {
            /* hero */
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            if (has(heroBits)) tl.to(heroBits, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0);
            if (title) {
              gsap.set(title, { autoAlpha: 1 });
              split = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });
              tl.from(split.words, { yPercent: 110, rotation: 3, duration: 0.85, stagger: 0.035 }, 0.1);
              tl.add(() => {
                split?.revert();
                split = null;
              });
            }
            if (has(cover)) {
              tl.to(cover, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.in" }, 0.35).to(cover, { rotation: 0, duration: 1.4, ease: "elastic.out(1, 0.35)" }, 0.85);
              tl.set(cover, { clearProps: "transform" });
            }
            if (has(side)) tl.to(side, { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.12, clearProps: "transform" }, 0.5);

            /* the story, block by block as it scrolls in */
            if (has(story)) {
              ScrollTrigger.batch(story, {
                start: "top 90%",
                once: true,
                onEnter: (batch) =>
                  gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, ease: "power3.out", clearProps: "transform" }),
              });
              q("[data-story] h2").forEach((h) =>
                gsap.fromTo(h, { "--rule": 0 }, { "--rule": 1, duration: 0.9, ease: "power2.inOut", scrollTrigger: { trigger: h, start: "top 85%", once: true } }),
              );
            }

            /* share buttons pop in where they sit */
            q("[data-share]").forEach((list) => {
              const items = gsap.utils.toArray<HTMLElement>("[data-share-item]", list);
              gsap.from(items, { autoAlpha: 0, scale: 0.4, rotation: -20, duration: 0.5, stagger: 0.06, ease: "back.out(2.4)", clearProps: "all", scrollTrigger: { trigger: list, start: "top 92%", once: true } });
            });

            /* keep reading: dealt onto the wall */
            if (has(related))
              gsap.to(related, {
                autoAlpha: 1,
                y: 0,
                rotation: (i: number) => [-1.2, 0.8, -0.6][i % 3],
                duration: 0.8,
                stagger: 0.14,
                ease: "back.out(1.5)",
                scrollTrigger: { trigger: related[0], start: "top 88%", once: true },
              });
          }),
        );
        return () => {
          stop();
          split?.revert();
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
