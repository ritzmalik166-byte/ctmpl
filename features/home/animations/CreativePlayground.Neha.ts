"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { blinkShut, usePuppet } from "./puppet";
import { STAMP_LANDS_AT } from "./CreativePlayground.FilingRoom";

/**
 * Neha stamps a new case file: she rocks back a little, then leans in toward
 * the desk (timed to land with the APPROVED seal on the file) and straightens up.
 * Runs each time `signal` changes (not on load).
 */
export function useNehaStamp(signal: number) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const lean = ref.current;
      if (!signal || !lean || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: STAMP_LANDS_AT - 0.42 })
        .to(lean, { rotation: 1, duration: 0.26, ease: "power2.out" }) // rock back
        .to(lean, { rotation: -2.4, scaleY: 0.985, duration: 0.16, ease: "power3.in" }) // in toward the file
        .to(lean, { rotation: 0, scaleY: 1, duration: 0.5, ease: "power2.inOut" }, "+=0.08");
    },
    { scope: ref, dependencies: [signal] }
  );
  return ref;
}

/**
 * Neha, the filing-room clerk. Every few seconds she tells us something: her
 * brows go up and her smile broadens as she starts, her head tilts one way
 * then the other, and she shifts her weight a little; then the smile settles
 * back. In between she blinks, breathes and sways gently on her feet.
 */
export function useNehaPuppet() {
  return usePuppet((q) => {
    const [neha, head, smile, brows] = [q("neha"), q("head"), q("smile"), q("brows")];
    gsap.set([smile, brows], { opacity: 0 });

    const telling = gsap.timeline({ repeat: -1, delay: 1, repeatDelay: 2.4 });
    const end = 3.1;
    telling
      // brows up as she starts (an eyebrow flash), and once more mid-sentence
      .to(brows, { opacity: 1, duration: 0.14, ease: "power2.out" }, 0.05)
      .to(brows, { opacity: 0, duration: 0.3, ease: "sine.inOut" }, 0.75)
      .to(brows, { opacity: 1, duration: 0.14, ease: "power2.out" }, 1.6)
      .to(brows, { opacity: 0, duration: 0.35, ease: "sine.inOut" }, 2.1)
      // her smile broadens, holds, and eases back once she's said it
      .to(smile, { opacity: 1, duration: 0.35, ease: "sine.out" }, 0.1)
      .to(smile, { opacity: 0, duration: 0.6, ease: "sine.inOut" }, end)
      // head: a tilt as she starts, the other way mid-sentence, then straight
      .to(head, { rotation: 2, duration: 0.5, ease: "sine.inOut" }, 0)
      .to(head, { rotation: -1.5, duration: 0.6, ease: "sine.inOut" }, 0.9)
      .to(head, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, end - 0.2)
      // a small lift as she begins
      .to(neha, { yPercent: -0.35, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.1);

    // her weight shifts slowly from foot to foot
    const sway = gsap.fromTo(neha, { rotation: -0.5, x: -1 }, { rotation: 0.5, x: 1, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const blinking = blinkShut(q("eyes"));
    const breathing = gsap.to(neha, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [telling, sway, blinking, breathing];
  });
}
