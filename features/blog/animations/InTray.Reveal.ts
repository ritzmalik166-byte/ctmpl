"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Blog · 05 The in-tray (newsletter), once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave, the lead;
 *  2. the sign-up strip unrolls from its left edge and its tapes are pressed on;
 *  3. the wire tray slides in from the right and lands with a bump; the
 *     letters drop into it one by one, each settling with a bounce.
 * Hovering the tray (mouse): the top letter lifts out and peeks, then drops
 * back. Sending is animated by InTray.Desk. Waits for fonts and the welcome
 * gateway; with reduced motion everything is simply there.
 */
export function useInTrayReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-tray="${name}"]`);
      const header = headerParts(root);
      const strip = one("strip");
      const tray = one("tray");
      const letters = gsap.utils.toArray<HTMLElement>('[data-tray="letter"]', root);
      const top = letters[letters.length - 1];

      const hidden = [header.label, header.heading, header.lead, strip, tray].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });
      gsap.set(letters, { autoAlpha: 0 });

      let ready = false;
      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const trigger = { trigger: root, start: "top 75%", once: true };
        const tl = gsap.timeline({ scrollTrigger: trigger });
        revealHeader(tl, header, trigger, splits);

        if (strip) {
          const tapes = gsap.utils.toArray<HTMLElement>(strip.querySelectorAll(":scope > .bg-tape"));
          tl.fromTo(
            strip,
            { autoAlpha: 1, clipPath: "inset(-30px 100% -30px -30px)" },
            { clipPath: "inset(-30px -30px -30px -30px)", duration: 0.9, ease: "power3.inOut" },
            0.6,
          );
          if (tapes.length) {
            tl.fromTo(tapes, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2.6)", stagger: 0.15 }, 1.3);
          }
        }

        if (tray) {
          tl.fromTo(tray, { autoAlpha: 0, x: 140, rotation: 4 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.9, ease: "power3.out" }, 0.3).to(
            tray,
            { keyframes: { y: [0, -6, 0] }, duration: 0.3 },
            1.15,
          );
          letters.forEach((letter, i) => {
            const at = 1.3 + i * 0.25;
            tl.fromTo(
              letter,
              { autoAlpha: 0, y: -160, rotation: i % 2 ? 18 : -18 },
              { autoAlpha: 1, y: 0, rotation: 0, duration: 0.6, ease: "bounce.out" },
              at,
            );
          });
        }

        tl.add(() => {
          settleHeader(header, splits);
          gsap.set([strip, tray, ...letters].filter(Boolean), { clearProps: "transform,opacity,visibility,clipPath" });
          ready = true;
        });
      });

      // hover: the top letter lifts out of the tray and peeks
      if (tray && top && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const enter = contextSafe(() => {
          if (!ready) return;
          gsap.to(top, { y: -46, rotation: -4, duration: 0.45, ease: "back.out(2)", overwrite: "auto" });
        });
        const leave = contextSafe(() => {
          if (!ready) return;
          gsap.to(top, { y: 0, rotation: 0, duration: 0.6, ease: "bounce.out", overwrite: "auto", clearProps: "transform" });
        });
        tray.addEventListener("pointerenter", enter);
        tray.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          tray.removeEventListener("pointerenter", enter);
          tray.removeEventListener("pointerleave", leave);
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
