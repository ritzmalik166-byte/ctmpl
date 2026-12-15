"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { floors } from "@/features/service-floor/constants/floors";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const FLOORS = floors.length;
/** Floor rows share 400 stage px with the ground floor (36 px for ten floors). Index -1 is the ground floor. */
export const FLOOR_H = Math.floor(400 / (FLOORS + 1));
/** The car's y for a floor (floor 01 = index 0, at the bottom; ground = -1). */
export const carY = (index: number) => (FLOORS - 1 - index) * FLOOR_H;
/** The dial's needle: ground far left, the top floor far right. */
export const needle = (index: number) => -80 + ((index + 1) * 160) / FLOORS;
/** How long the lift waits at each floor on its own rounds. */
const DWELL = 1.6;

export type BuildingApi = { hold: (index: number) => void; release: () => void };

/** One prop's little moment, keyed by the `data-fx` name its parts carry. */
const FX: Record<string, (els: Element[], tl: gsap.core.Timeline) => void> = {
  spin: (els, tl) => tl.to(els, { rotation: "+=360", transformOrigin: "50% 50%", duration: 1.1, ease: "power2.inOut" }, 0),
  slide: (els, tl) => tl.fromTo(els, { x: 0 }, { x: 10, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, 0.1),
  wave: (els, tl) => tl.fromTo(els, { opacity: 0.15 }, { opacity: 1, duration: 0.22, stagger: 0.12, yoyo: true, repeat: 3 }, 0),
  clap: (els, tl) =>
    tl
      .to(els, { rotation: -28, transformOrigin: "0% 100%", duration: 0.25, ease: "power2.out" }, 0)
      .to(els, { rotation: 0, duration: 0.12, ease: "power4.in" }, 0.45),
  blink: (els, tl) => tl.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.15, yoyo: true, repeat: 4 }, 0),
  type: (els, tl) => tl.fromTo(els, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.3, stagger: 0.15, ease: "power1.out" }, 0),
  star: (els, tl) => tl.fromTo(els, { rotation: 0, scale: 1.45, transformOrigin: "50% 50%" }, { rotation: 144, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.5)" }, 0.1),
  beam: (els, tl) => tl.fromTo(els, { opacity: 0.2 }, { opacity: 0.75, duration: 0.3, yoyo: true, repeat: 1 }, 0),
  bar: (els, tl) => tl.fromTo(els, { scaleY: 0.15, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.45, stagger: 0.08, ease: "back.out(2)" }, 0),
  pop: (els, tl) => tl.fromTo(els, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.45),
  glow: (els, tl) => tl.fromTo(els, { opacity: 0.1 }, { opacity: 0.85, duration: 0.25, yoyo: true, repeat: 3 }, 0),
  fan: (els, tl) => tl.fromTo(els, { rotation: 0, transformOrigin: "50% 100%" }, { rotation: (i) => (i - 1) * 16, duration: 0.5, ease: "back.out(2.2)" }, 0.15),
};

/**
 * The CTM building in the services hero.
 *
 * Entrance (after the welcome screen and fonts): the ground floor rises, then
 * the floors drop onto it one by one with a paper bounce, each room's
 * prop pops in, the roof lands and its flag unfurls, and the lift shaft
 * appears. Then the lift goes on its rounds: up and down the building, a
 * floor at a time; at each stop the room lights up, its prop does its thing
 * (the radio's waves pulse, the clapper snaps, the chart grows…), the dial
 * swings to it and the pinned tag reads "Floor 0X · Name". The rounds pause
 * while the hero is off screen.
 *
 * Hovering or focusing a floor (each is a link to its page) sends the lift
 * straight there and holds it; leaving lets it carry on. While the hero
 * scrolls away the clouds and birds drift; the building stays put.
 * Reduced motion: everything still, every room faintly lit.
 */
export function useHeroBuilding(ref: RefObject<HTMLElement | null>) {
  const api = useRef<BuildingApi>({ hold: () => {}, release: () => {} });

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel, root);
      const one = (sel: string) => root.querySelector<HTMLElement>(sel);

      const rows = q("[data-floor]").sort((a, b) => Number(a.dataset.floor) - Number(b.dataset.floor));
      const lights = rows.map((row) => row.querySelector("[data-light]"));
      const car = one("[data-car]");
      const doors = q("[data-door]");
      const dial = root.querySelector<SVGElement>("[data-needle]");
      const tag = one("[data-tag]");
      const tagText = one("[data-tag-text]");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        gsap.set(lights, { opacity: 0.35 });
        return;
      }

      /* ---------------- the lift ---------------- */
      let at = -1;
      let dir = 1;
      let held = false;
      let visible = true;
      let ready = false;
      let next: gsap.core.Tween | null = null;
      let fx: gsap.core.Timeline | null = null;

      const label = (index: number) => rows[index]?.getAttribute("aria-label") ?? "";

      const arrive = contextSafe((index: number) => {
        lights.forEach((light, i) => light && gsap.to(light, { opacity: i === index ? 1 : 0, duration: 0.35, overwrite: true }));
        if (doors.length) gsap.fromTo(doors, { scaleX: 1 }, { scaleX: 0.15, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, repeatDelay: 0.7, overwrite: true });
        const row = rows[index];
        fx?.progress(1).kill();
        fx = gsap.timeline();
        if (row) {
          const byName = new Map<string, Element[]>();
          row.querySelectorAll<SVGElement>("[data-fx]").forEach((el) => {
            const name = el.dataset.fx ?? "";
            byName.set(name, [...(byName.get(name) ?? []), el]);
          });
          byName.forEach((els, name) => FX[name]?.(els, fx!));
        }
        if (tag && tagText) {
          gsap
            .timeline()
            .to(tag, { rotation: 8, autoAlpha: 0, y: 6, duration: 0.16, ease: "power2.in", overwrite: true })
            .add(() => void (tagText.textContent = label(index)))
            .to(tag, { rotation: 0, autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(2.4)" });
        }
      });

      const goTo = contextSafe((index: number) => {
        if (!car) return;
        const distance = Math.abs(index - at);
        at = index;
        const duration = distance === 0 ? 0.01 : 0.35 + 0.16 * distance;
        gsap.to(car, { y: carY(index), duration, ease: "power2.inOut", overwrite: true, onComplete: () => arrive(index) });
        if (dial) gsap.to(dial, { rotation: needle(index), svgOrigin: "24 24", duration, ease: "back.out(1.6)", overwrite: true });
      });

      const schedule = contextSafe((delay: number) => {
        next?.kill();
        if (held || !visible || !ready) return;
        next = gsap.delayedCall(delay, () => {
          if (at >= FLOORS - 1) dir = -1;
          else if (at <= 0) dir = 1;
          goTo(at + dir);
          schedule(DWELL + 0.35 + 0.16);
        });
      });

      api.current = {
        hold: contextSafe((index: number) => {
          held = true;
          next?.kill();
          if (ready) goTo(index);
        }),
        release: contextSafe(() => {
          held = false;
          schedule(1.2);
        }),
      };

      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (st) => {
          visible = st.isActive;
          if (visible) schedule(0.6);
          else next?.kill();
        },
      });

      /* ---------------- entrance ---------------- */
      const ground = one("[data-ground]");
      const roof = one("[data-roof]");
      const flag = root.querySelector<SVGElement>("[data-flag]");
      const shaft = one("[data-shaft]");
      const props = q<SVGElement>("[data-prop]");
      const parts = [ground, roof, shaft, tag].filter(Boolean);
      gsap.set(parts, { autoAlpha: 0 });
      gsap.set(rows, { autoAlpha: 0, y: -70 });
      gsap.set(props, { scale: 0, transformOrigin: "50% 100%" });
      if (flag) gsap.set(flag, { scaleX: 0, transformOrigin: "0% 50%" });
      if (car) gsap.set(car, { y: carY(-1) });

      let stop = () => {};
      const build = contextSafe(() => {
        const tl = gsap.timeline({ delay: 0.15, onComplete: () => ((ready = true), goTo(0), schedule(DWELL + 0.7)) });
        if (ground) tl.fromTo(ground, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.8)" }, 0);
        rows.forEach((row, i) => {
          tl.to(row, { autoAlpha: 1, y: 0, duration: 0.5, ease: "bounce.out" }, 0.3 + i * 0.13);
          const prop = row.querySelector("[data-prop]");
          if (prop) tl.to(prop, { scale: 1, duration: 0.45, ease: "back.out(2.6)" }, 0.55 + i * 0.13);
        });
        const top = 0.3 + FLOORS * 0.13;
        if (roof) tl.fromTo(roof, { autoAlpha: 0, y: -50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "bounce.out" }, top);
        if (flag) tl.to(flag, { scaleX: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }, top + 0.35);
        if (shaft) tl.fromTo(shaft, { autoAlpha: 0, clipPath: "inset(100% 0 0 0)" }, { autoAlpha: 1, clipPath: "inset(0% 0 0 0)", duration: 0.6, ease: "power2.out", clearProps: "clipPath" }, top);
        if (tag) tl.fromTo(tag, { autoAlpha: 0, y: 20, rotation: -10 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.6, ease: "back.out(2)" }, top + 0.2);
      });
      document.fonts.ready.then(() => {
        if (ref.current) stop = afterIntro(build);
      });

      /* ---------------- scrolling away: only the sky drifts; the building stays on the ground ---------------- */
      const section = root.closest("section") ?? root;
      const scroll = { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 };
      q("[data-cloud]").forEach((cloud, i) => gsap.to(cloud, { x: i % 2 ? -46 : 52, ease: "none", scrollTrigger: scroll }));
      q("[data-bird]").forEach((bird, i) => gsap.to(bird, { x: 70 + i * 20, y: -18, ease: "none", scrollTrigger: scroll }));

      return () => {
        stop();
        next?.kill();
        api.current = { hold: () => {}, release: () => {} };
      };
    },
    { scope: ref },
  );

  return api;
}
