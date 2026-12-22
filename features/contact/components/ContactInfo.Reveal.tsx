"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The Contact info <section>, carrying its motion:
 *
 * - Header: the eyebrow rises, the headline's words rise in a wave.
 * - Each card, as it scrolls in (left to right on desktop): its push pin drops
 *   into the wall, the card swings down from the pin and settles; the icon is
 *   drawn on in ink, the words set in and the hand-written link is written
 *   across.
 * - Desktop: the three cards drift a little against each other as you scroll.
 *
 * The hover motion is CSS (ContactInfo.Section / ContactInfo.Icons), on
 * desktops with a mouse only. Splits are reverted and inline styles cleared
 * once each part settles. Reduced motion: everything simply shows.
 */
function ContactInfoReveal({ children, ...props }: ComponentPropsWithoutRef<"section">) {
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

        /* header */
        const eyebrow = one("[data-ci-eyebrow]");
        const title = one("[data-ci-title]");
        let split: SplitText | null = null;
        const head = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 78%", once: true, refreshPriority: -1 },
          onComplete: () => {
            split?.revert();
            gsap.set([eyebrow, title].filter(Boolean), { clearProps: "transform,opacity,visibility" });
          },
        });
        if (eyebrow) head.fromTo(eyebrow, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0);
        if (title) {
          split = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });
          head.from(split.words, { yPercent: 115, rotation: 3, duration: 0.9, stagger: 0.05, ease: "power3.out" }, 0.1);
        }
        // a timeline's ScrollTrigger waits a tick to measure itself; measure it now, or the next trigger made
        // in this pass measures it mid-way through its own refresh and, if it is already scrolled past, this
        // once-only trigger kills itself there and ScrollTrigger crashes ("reading 'end'")
        head.scrollTrigger?.refresh();

        /* the cards */
        all("[data-ci-item]").forEach((item, i) => {
          const pin = one("[data-ci-pin]", item);
          const card = one("[data-ci-card]", item);
          const ink = all<SVGGeometryElement>("[data-ci-draw]", item);
          const words = all("[data-ci-text]", item);
          const link = one("[data-ci-link]", item);
          const swing = i % 2 ? -11 : 12;

          const tl = gsap.timeline({
            delay: desktop ? i * 0.2 : 0,
            scrollTrigger: { trigger: item, start: "top 86%", once: true, refreshPriority: -1 },
            onComplete: () => {
              gsap.set([pin, card, ...words, link].filter(Boolean), { clearProps: "transform,opacity,visibility,clipPath,transformOrigin" });
              gsap.set(ink, { clearProps: "strokeDasharray,strokeDashoffset" });
            },
          });
          if (pin) tl.fromTo(pin, { autoAlpha: 0, y: -46, scale: 1.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(3)" }, 0);
          if (card) {
            tl.fromTo(
              card,
              { autoAlpha: 0, y: -26, rotation: swing, transformOrigin: "50% 0%" },
              { autoAlpha: 1, y: 0, rotation: 0, duration: 1.5, ease: "elastic.out(1, 0.45)" },
              0.22,
            );
          }
          if (ink.length) {
            gsap.set(ink, { strokeDasharray: 1, strokeDashoffset: 1 });
            tl.to(ink, { strokeDashoffset: 0, duration: 0.7, stagger: 0.08, ease: "power2.inOut" }, 0.55);
          }
          if (words.length) tl.fromTo(words, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08, ease: "power3.out" }, 0.5);
          if (link) tl.fromTo(link, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: 0.8, ease: "power2.inOut" }, 0.85);
          tl.scrollTrigger?.refresh(); // measured now (see the header's)
        });

        /* desktop depth: the cards drift against each other */
        if (desktop) {
          const list = one("[data-ci-list]");
          all("[data-ci-item]").forEach((item, i) => {
            gsap.fromTo(
              item,
              { y: [14, -10, 18][i % 3] },
              { y: [-14, 10, -18][i % 3], ease: "none", scrollTrigger: { trigger: list ?? root, start: "top bottom", end: "bottom top", scrub: 0.6, refreshPriority: -1 } },
            );
          });
        }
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

export default ContactInfoReveal;
