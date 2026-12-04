"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { talkFrames } from "@/features/home/animations/puppet";

gsap.registerPlugin(useGSAP);

/**
 * The little scene by the footer's board, played on a loop (inside `ref`):
 *  1. she talks about the board (two lines, bubbles over her head, her mouth moving);
 *  2. from where he stands, he calls over with a little nod: "Hey! Good morning!";
 *  3. she leans his way and answers; he answers back;
 *  4. she carries on.
 * Its parts: `data-actor="lead" | "producer"` (each wraps one of them, their
 * floor shadow and their bubbles), their mouths (`data-part="mouth-shut" | "mouth-small" | "mouth-wide"`) and the
 * bubbles (`data-bubble="<id>"`). Waits for the welcome gateway, pauses while
 * off-screen, and doesn't play at all with reduced motion.
 */
export function useFooterScene() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const all = <T extends Element = HTMLElement>(sel: string, scope: Element = el) => gsap.utils.toArray<T>(sel, scope);
      const [lead] = all('[data-actor="lead"]');
      const [producer] = all('[data-actor="producer"]');
      if (!lead || !producer) return;
      const bubbles = all("[data-bubble]");
      gsap.set([lead, producer], { transformOrigin: "50% 100%" });
      gsap.set(bubbles, { autoAlpha: 0, scale: 0.6 });

      const t = gsap.timeline({ repeat: -1, repeatDelay: 3, delay: 1, paused: true });
      const say = (who: HTMLElement, id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
        // their mouths: frames from their own art, small or wide a syllable at a time; his lips stay
        // closed over his grin (shut) all the while he talks, so his teeth never show
        const [shut, small, wide] = ["shut", "small", "wide"].map((k) => all(`[data-part="mouth-${k}"]`, who));
        const end = talkFrames(t, small, wide, at + 0.15, Math.max(3, Math.floor((length - 0.45) / 0.23)));
        if (shut.length) t.set(shut, { opacity: 1 }, at).set(shut, { opacity: 0 }, Math.max(end, at + length) + 0.05);
      };
      // 1. she talks about the board
      say(lead, "lead-0", 0, 2.4);
      say(lead, "lead-1", 2.9, 2.4);
      // 2. he calls over a hello, with a little nod her way
      t.to(producer, { rotation: -2, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, 5.8);
      say(producer, "producer-hello", 5.8, 1.9);
      // 3. she leans his way and answers; he answers back
      t.to(lead, { rotation: 1.8, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1, repeatDelay: 1.2 }, 8.2);
      say(lead, "lead-reply", 8.2, 2.2);
      t.to(producer, { rotation: -1.5, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, 10.8);
      say(producer, "producer-bye", 10.8, 1.9);
      // 4. she carries on
      say(lead, "lead-after", 13.4, 2.2);

      let started = false;
      let visible = false;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (started) t.paused(!visible);
      });
      observer.observe(el);
      const stopWaiting = afterIntro(() => {
        started = true;
        t.paused(!visible);
      });

      return () => {
        stopWaiting();
        observer.disconnect();
        t.kill();
      };
    },
    { scope: ref }
  );

  return ref;
}
