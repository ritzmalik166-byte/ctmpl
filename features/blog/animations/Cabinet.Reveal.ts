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
 * Blog · 04 "Most read this month", once, as the section scrolls into view:
 *  1. the header: label and plane, headline words in a wave, the lead;
 *  2. the filing cabinet slides in from the left and lands with a bump;
 *  3. its drawers are shoved shut one by one, top to bottom, each with a
 *     rattle of the cabinet; their label cards are typed as they close;
 *  4. the reads counters count up;
 *  5. the "#1" rosette thumps onto the top drawer, and the open folder
 *     (desktop) slides out from behind the cabinet.
 * Opening drawers later is animated by Cabinet.Drawers. Waits for fonts and
 * the welcome gateway; with reduced motion everything is simply there.
 */
export function useCabinetReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-cab="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-cab="${name}"]`, root);

      const header = headerParts(root);
      const cabinet = one("cabinet");
      const body = one("body");
      const fronts = all("front");
      const labels = all("label");
      const reads = all("reads");
      const rosette = one("rosette");
      const folder = all("folder").find((f) => !f.classList.contains("invisible") && f.getClientRects().length > 0) ?? null;

      const hidden = [header.label, header.heading, header.lead, body, rosette, folder].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });

      let stopWaiting = () => {};
      const build = contextSafe(() => {
        const headSplits: SplitText[] = [];
        const headTrigger = { trigger: root, start: "top 78%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, headSplits);
        headTl.add(() => settleHeader(header, headSplits));

        if (!cabinet || !body) return;
        const splits: SplitText[] = [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: cabinet, start: "top 80%", once: true } });

        // the cabinet slides in and bumps to a stop
        tl.fromTo(body, { autoAlpha: 0, x: -120, rotation: -3 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.8, ease: "power3.out" }, 0).to(
          body,
          { keyframes: { y: [0, -6, 0] }, duration: 0.3, ease: "power1.out" },
          0.72,
        );

        // drawers shoved shut, top to bottom, each rattling the cabinet
        fronts.forEach((front, i) => {
          const at = 0.95 + i * 0.22;
          tl.fromTo(front, { x: 46 }, { x: 0, duration: 0.32, ease: "back.out(3)" }, at).to(
            body,
            { keyframes: { x: [-3, 2.5, -1.5, 0] }, duration: 0.24, ease: "none" },
            at + 0.22,
          );
          const label = labels[i];
          if (label) {
            const s = SplitText.create(label, { type: "chars", aria: "auto" });
            splits.push(s);
            tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.035, ease: "none" }, at + 0.1);
          }
          const counter = reads[i];
          if (counter) {
            const target = Number(counter.dataset.value ?? 0);
            const n = { v: 0 };
            counter.textContent = "0";
            tl.to(n, { v: target, duration: 1.1, ease: "power2.out", onUpdate: () => void (counter.textContent = Math.round(n.v).toLocaleString("en-IN")) }, at + 0.2);
          }
        });

        const after = 0.95 + fronts.length * 0.22 + 0.25;
        if (rosette) {
          tl.fromTo(rosette, { autoAlpha: 0, scale: 2.6, rotation: -40 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2.4)" }, after).to(
            body,
            { keyframes: { y: [0, 3, 0] }, duration: 0.2 },
            after + 0.3,
          );
        }
        // the first drawer pulls out and its folder slides out (desktop)
        if (fronts[0]) tl.to(fronts[0], { x: 12, duration: 0.45, ease: "back.out(2)" }, after + 0.2);
        if (folder) {
          tl.fromTo(folder, { autoAlpha: 1, xPercent: -105, rotation: -2 }, { xPercent: 0, rotation: 0, duration: 0.85, ease: "back.out(1.3)" }, after + 0.3);
        }

        tl.add(() => {
          splits.forEach((s) => s.revert());
          gsap.set([body, rosette, folder].filter(Boolean), { clearProps: "transform,opacity,visibility" });
        });
      });

      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => stopWaiting();
    },
    { scope: ref },
  );

  return ref;
}
