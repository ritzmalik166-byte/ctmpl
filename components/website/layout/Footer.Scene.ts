"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { footerContent } from "@/config/footer";

gsap.registerPlugin(useGSAP);

/**
 * The little scene by the footer's board, played on a loop (inside `ref`). Each
 * expression is one of their drawn poses (`data-pose`: hers stand, greet, call,
 * talk; his stand, greet, talk, walk), swapped in with a quick dissolve:
 *  1. he walks two steps over towards her and they greet each other, waving
 *     ("Hey! Good morning!" / "Morning! Coffee at 11?");
 *  2. he answers, gesturing as he talks; she talks with him about the board;
 *  3. he walks two steps back to his spot;
 *  4. her phone rings (ripples from it, "CTM Team calling…"); she takes the
 *     call, phone at her ear, and talks with them a while (her lines, and
 *     theirs from her phone);
 *  5. she talks us through the contact note, her hand open towards it, a
 *     stroke of highlighter sweeping behind each way to reach us in turn.
 * As they talk their mouth opens and closes (`data-part="shut"`, the closed
 * mouth over an open-mouthed pose); a wave or a gesture is a hand turning at the
 * wrist (`data-part="hand-<pose>"`). Also: `data-actor="lead" | "producer"`
 * (each wraps one of them, their floor shadow and their bubbles), her phone's
 * ring (`data-part="phone-ring"`, its `"ripple"`s), the bubbles
 * (`data-bubble="<id>"`) and, on the contact note, the highlighter strokes
 * (`data-contact-mark="call" | "mail" | "visit"`). Waits for the welcome gateway,
 * pauses while off-screen, and doesn't play at all with reduced motion.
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

      /** Their mouth moving: the closed mouth flicked over the open one, syllable by syllable. */
      const mouth = (who: HTMLElement, at: number, length: number) => {
        const shut = all('[data-part="shut"]', who);
        let s = at;
        let i = 0;
        while (s < at + length - 0.15) {
          const d = [0.14, 0.2, 0.11, 0.17, 0.24, 0.13][i++ % 6];
          t.set(shut, { opacity: i % 2 }, s);
          s += d;
        }
        t.set(shut, { opacity: 0 }, at + length);
      };

      /** A line in a bubble, `who`'s mouth moving with it (none: the caller's, from her phone). */
      const say = (who: HTMLElement | null, id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
        if (who) mouth(who, at + 0.12, length - 0.2);
      };

      const hand = (who: HTMLElement, name: string) => all(`[data-part="hand-${name}"]`, who);
      /** A wave: the raised hand rocking at the wrist, `times` times, easing to a stop. */
      const wave = (who: HTMLElement, at: number, times: number) => {
        const h = hand(who, "greet");
        t.fromTo(h, { rotation: 0 }, { rotation: -12, duration: 0.17, ease: "sine.out" }, at)
          .to(h, { rotation: 12, duration: 0.32, ease: "sine.inOut", yoyo: true, repeat: times * 2 - 2 }, at + 0.17)
          .to(h, { rotation: 0, duration: 0.22, ease: "sine.inOut" }, at + 0.17 + 0.32 * (times * 2 - 1));
      };
      /** The hand marking their points as they talk: a small dip and back, now and then. */
      const beats = (who: HTMLElement, at: number, length: number, size: number) => {
        const h = hand(who, "talk");
        for (let s = at + 0.25; s < at + length - 0.5; s += 0.95) t.to(h, { rotation: size, duration: 0.24, ease: "sine.inOut", yoyo: true, repeat: 1 }, s);
      };

      /**
       * Him walking two steps (`dir` -1: left, towards her; 1: right, back), facing the way he goes:
       * his stride pose and his standing one in turn as he moves, a little bob on each step.
       */
      const STEP = 0.5;
      const walk = (dir: -1 | 1, at: number) => {
        const [figure] = all('[data-part="figure"]', producer);
        const strideX = () => producer.offsetHeight * 0.13;
        if (dir === 1) t.set(figure, { scaleX: -1 }, at);
        for (let k = 0; k < 2; k++) {
          const s = at + k * STEP;
          pose(producer, "walk", s, 0.08);
          pose(producer, "stand", s + STEP * 0.62, 0.08);
          t.to(producer, { y: -3, duration: STEP / 2, ease: "sine.out", yoyo: true, repeat: 1 }, s);
        }
        t.to(producer, { x: () => (dir === -1 ? -2 : 0) * strideX(), duration: STEP * 2, ease: "none" }, at);
        if (dir === 1) t.set(figure, { scaleX: 1 }, at + STEP * 2 + 0.05);
        return at + STEP * 2 + 0.1;
      };
      const marks = (kind: string) => gsap.utils.toArray<HTMLElement>(`[data-contact-mark="${kind}"]`, el.closest("footer") ?? el);

      // 1. he walks over towards her; they greet each other
      let at = walk(-1, 0.4);
      pose(producer, "greet", at + 0.1);
      wave(producer, at + 0.35, 3);
      say(producer, "producer-hello", at + 0.4, 2);
      pose(producer, "stand", at + 2.5);
      pose(lead, "greet", at + 2.3);
      wave(lead, at + 2.55, 2);
      say(lead, "lead-reply", at + 2.6, 2.1);
      pose(lead, "stand", at + 4.8);

      // 2. he answers, gesturing; she talks with him about the board, he listening (a nod)
      at += 5.1;
      pose(producer, "talk", at);
      say(producer, "producer-bye", at + 0.1, 1.9);
      beats(producer, at + 0.1, 1.9, -6);
      pose(producer, "stand", at + 2.15);
      at += 2.5;
      pose(lead, "talk", at);
      say(lead, "lead-0", at + 0.1, 2.4);
      say(lead, "lead-1", at + 2.9, 2.4);
      beats(lead, at + 0.1, 5.2, 6);
      t.to(producer, { rotation: -0.8, transformOrigin: "50% 100%", duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: 1 }, at + 1.2);
      pose(lead, "stand", at + 5.45);

      // 3. he walks back to his spot
      at = walk(1, at + 5.8);

      // 4. her phone rings; she takes the call and talks with them a while
      const ring = all('[data-part="phone-ring"]', lead);
      const ripples = all('[data-part="ripple"]', lead);
      const RING = at + 0.4;
      t.fromTo(ring, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, RING)
        .fromTo(ripples, { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, ease: "power1.out", stagger: { each: 0.3, repeat: 1 } }, RING)
        .to(ring, { autoAlpha: 0, duration: 0.2 }, RING + 1.9);
      pose(lead, "call", RING + 2);
      at = RING + 2.45;
      footerContent.scene.call.forEach(({ who, line }, i) => {
        const length = Math.max(1.7, line.length * 0.065);
        say(who === "lead" ? lead : null, `call-${i}`, at, length);
        at += length + 0.4;
      });
      pose(lead, "stand", at);

      // 5. she talks us through the contact note, her hand open towards it, the highlighter sweeping in
      const POINT = at + 0.8;
      pose(lead, "talk", POINT);
      (["call", "mail", "visit"] as const).forEach((kind, i) => {
        const s = POINT + 0.3 + i * 2.8;
        t.fromTo(marks(kind), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, s + 0.2)
          .to(marks(kind), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.35, ease: "power1.in" }, s + 2.4)
          .set(marks(kind), { transformOrigin: "0% 50%" }, s + 2.76);
        say(lead, `lead-${kind}`, s, 2.4);
        beats(lead, s, 2.4, 5);
      });
      pose(lead, "stand", POINT + 0.3 + 3 * 2.8);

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
