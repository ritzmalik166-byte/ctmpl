"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { footerContent } from "@/config/footer";

gsap.registerPlugin(useGSAP);

/**
 * The little scene by the footer's board, played on a loop (inside `ref`). Each
 * expression is one of their drawn poses (`data-pose`: hers call, call2, call3,
 * all on the phone; his stand, greet), swapped in with a quick dissolve:
 *  1. her phone rings (ripples from it, "CTM Team calling…"); she takes the
 *     call and talks with them a while (her lines, gesturing as she talks, and
 *     theirs from her phone);
 *  2. he waves hello ("Hey! Good morning!"); she waves back, still on the
 *     phone ("Morning! Coffee at 11?"); he answers;
 *  3. she talks us through the contact note, her hand open towards it, a
 *     stroke of highlighter sweeping behind each way to reach us in turn.
 * Also: `data-actor="lead" | "producer"` (each wraps one of them, their floor
 * shadow and their bubbles), her phone's ring (`data-part="phone-ring"`, its
 * `"ripple"`s), the bubbles (`data-bubble="<id>"`) and, on the contact note, the
 * highlighter strokes (`data-contact-mark="call" | "mail" | "visit"`). Waits for
 * the welcome gateway, pauses while off-screen, and doesn't play at all with
 * reduced motion.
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
      gsap.set(bubbles, { autoAlpha: 0, scale: 0.6 });

      const t = gsap.timeline({ repeat: -1, repeatDelay: 3, delay: 1, paused: true });

      /** Into one of `who`'s poses (the others out): a quick dissolve. */
      const pose = (who: HTMLElement, name: string, at: number, fade = 0.16) => {
        const poses = all("[data-pose]", who);
        t.to(poses.filter((p) => p.dataset.pose === name), { opacity: 1, duration: fade, ease: "power1.out" }, at).to(
          poses.filter((p) => p.dataset.pose !== name),
          { opacity: 0, duration: fade, ease: "power1.in" },
          at + fade * 0.25
        );
      };

      /** A line in a bubble. */
      const say = (id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
      };
      const marks = (kind: string) => gsap.utils.toArray<HTMLElement>(`[data-contact-mark="${kind}"]`, el.closest("footer") ?? el);

      // 1. her phone rings; she takes the call and talks with them a while, her free hand moving as she talks
      const ring = all('[data-part="phone-ring"]', lead);
      const ripples = all('[data-part="ripple"]', lead);
      const RING = 0.4;
      t.fromTo(ring, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, RING)
        .fromTo(ripples, { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, ease: "power1.out", stagger: { each: 0.3, repeat: 1 } }, RING)
        .to(ring, { autoAlpha: 0, duration: 0.2 }, RING + 1.9);
      let at = RING + 2.2;
      let hers = 0;
      footerContent.scene.call.forEach(({ who, line }, i) => {
        const length = Math.max(1.7, line.length * 0.065);
        if (who === "lead") {
          // every other line of hers, her hand opens as she says it
          if (hers++ % 2 === 1) {
            pose(lead, "call2", at);
            pose(lead, "call", at + length);
          }
        }
        say(`call-${i}`, at, length);
        at += length + 0.4;
      });

      // 2. he waves hello; she waves back, still on the phone; he answers
      at += 0.4;
      pose(producer, "greet", at);
      say("producer-hello", at + 0.2, 2);
      pose(producer, "stand", at + 2.4);
      pose(lead, "call3", at + 2.3);
      say("lead-reply", at + 2.5, 2.1);
      pose(lead, "call", at + 4.7);
      say("producer-bye", at + 4.9, 1.9);
      at += 7.2;

      // 3. she talks us through the contact note, her hand open towards it, the highlighter sweeping in
      pose(lead, "call2", at);
      (["call", "mail", "visit"] as const).forEach((kind, i) => {
        const s = at + 0.3 + i * 2.8;
        t.fromTo(marks(kind), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, s + 0.2)
          .to(marks(kind), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.35, ease: "power1.in" }, s + 2.4)
          .set(marks(kind), { transformOrigin: "0% 50%" }, s + 2.76);
        say(`lead-${kind}`, s, 2.4);
      });
      pose(lead, "call", at + 0.3 + 3 * 2.8);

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
