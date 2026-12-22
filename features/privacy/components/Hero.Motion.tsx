"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The hero <section>, carrying its motion:
 *
 * - On arrival (after the welcome gateway): the copy rises in, the headline's
 *   words in a wave, the quick-link tags dropping in one by one. The file
 *   lands on the desk, the three sheets slide up out of it, the padlock swings
 *   in and snaps shut, the stamp thumps down, the note is pinned and the
 *   pencil rolls in.
 * - Scrolling away (scrubbed): the sheets lift further out of the file, the
 *   note and pencil drift apart and the copy eases up, as if leafing in.
 * - Desktop with a mouse: the scene's layers follow the pointer at their own
 *   depths. Clicking the stamp stamps it again.
 *
 * Hovers are CSS (Hero.File / Hero.Section). Reduced motion: it simply shows.
 */
function HeroMotion({ children, ...props }: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px) and (pointer: fine)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        const all = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
        const one = (sel: string) => root.querySelector<HTMLElement>(sel);

        const copy = all("[data-pv-in]");
        const title = one("[data-pv-title]");
        const tags = all("[data-pv-tag]");
        const folder = one("[data-pv-folder]");
        const sheets = all("[data-pv-sheet]");
        const stamp = one("[data-pv-stamp]");
        const lock = one("[data-pv-lock]");
        const shackle = one("[data-pv-shackle]");
        const note = one("[data-pv-note]");
        const pencil = one("[data-pv-pencil]");

        let split: SplitText | null = null;
        if (title) split = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });

        // hidden until the gateway is out of the way
        gsap.set(copy, { autoAlpha: 0, y: 24 });
        gsap.set(tags, { autoAlpha: 0, y: -26 });
        if (split) gsap.set(split.words, { yPercent: 115 });
        gsap.set([folder, note, pencil, lock, stamp].filter(Boolean), { autoAlpha: 0 });

        const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        intro.to(copy, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0);
        if (split) intro.to(split.words, { yPercent: 0, duration: 0.95, stagger: 0.06 }, 0.12);
        intro.to(tags, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "back.out(2.4)" }, 0.55);

        if (folder) intro.fromTo(folder, { autoAlpha: 0, y: 90, rotation: -5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.1, ease: "back.out(1.3)" }, 0.15);
        if (sheets.length) intro.from(sheets, { yPercent: 46, duration: 1, stagger: 0.12, ease: "back.out(1.6)" }, 0.55);
        if (lock) {
          intro.fromTo(lock, { autoAlpha: 0, rotation: 38, y: -40 }, { autoAlpha: 1, rotation: 0, y: 0, duration: 1.3, ease: "elastic.out(1, 0.4)" }, 0.9);
          if (shackle) intro.fromTo(shackle, { y: -12 }, { y: 0, duration: 0.25, ease: "power4.in" }, 1.45);
        }
        if (stamp) intro.fromTo(stamp, { autoAlpha: 0, scale: 2.4, rotation: -26 }, { autoAlpha: 0.85, scale: 1, rotation: 0, duration: 0.42, ease: "power4.in" }, 1.25);
        if (folder) intro.fromTo(folder, { y: 0 }, { y: 5, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.67);
        if (note) intro.fromTo(note, { autoAlpha: 0, y: -50, rotation: 22 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.2, ease: "elastic.out(1, 0.5)" }, 1.05);
        if (pencil) intro.fromTo(pencil, { autoAlpha: 0, x: -120, rotation: -30 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 1.1, ease: "power3.out" }, 1.2);

        intro.eventCallback("onComplete", () => {
          split?.revert();
          split = null;
          gsap.set([...copy, ...tags], { clearProps: "transform,translate,rotate,scale,opacity,visibility" });
        });

        const stop = afterIntro(() => intro.play());

        // scrubbed as the hero scrolls away
        const away = gsap.timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.7 } });
        sheets.forEach((s, i) => away.to(s, { y: -40 - i * 22, ease: "none" }, 0));
        if (note) away.to(note, { y: -60, rotation: 10, ease: "none" }, 0);
        if (pencil) away.to(pencil, { x: 50, ease: "none" }, 0);
        if (stamp) away.to(stamp, { rotation: 8, ease: "none" }, 0);

        // the stamp, stamped again on a click
        const restamp = contextSafe!(() => {
          if (!stamp) return;
          gsap
            .timeline()
            .to(stamp, { scale: 1.5, autoAlpha: 0.2, y: -18, duration: 0.18, ease: "power2.out" })
            .to(stamp, { scale: 1, autoAlpha: 0.85, y: 0, duration: 0.22, ease: "power4.in" })
            .fromTo(folder, { y: 0 }, { y: 4, duration: 0.07, yoyo: true, repeat: 1 }, ">-0.02");
        });
        stamp?.addEventListener("click", restamp);

        // desktop: the layers follow the mouse at their depths
        let onMove: ((e: PointerEvent) => void) | null = null;
        let onLeave: (() => void) | null = null;
        const scene = one("[data-pv-scene]");
        if (desktop && scene) {
          const layers = Array.from(scene.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => {
            const depth = Number(el.dataset.depth) || 1;
            return { depth, x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }) };
          });
          onMove = (e) => {
            const box = root.getBoundingClientRect();
            const nx = (e.clientX - box.left) / box.width - 0.5;
            const ny = (e.clientY - box.top) / box.height - 0.5;
            layers.forEach((l) => {
              l.x(nx * 18 * l.depth);
              l.y(ny * 14 * l.depth);
            });
          };
          onLeave = () => layers.forEach((l) => (l.x(0), l.y(0)));
          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);
        }

        return () => {
          stop();
          split?.revert();
          stamp?.removeEventListener("click", restamp);
          if (onMove) root.removeEventListener("pointermove", onMove);
          if (onLeave) root.removeEventListener("pointerleave", onLeave);
        };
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

export default HeroMotion;
