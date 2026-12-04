"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { talkFrames } from "@/features/home/animations/puppet";
import { footerContent } from "@/config/footer";

gsap.registerPlugin(useGSAP);

/**
 * The little scene by the footer's board, played on a loop (inside `ref`):
 *  1. she talks about the board (two lines, bubbles over her head, her mouth moving);
 *  2. he raises his hand and waves to her: "Hey! Good morning!";
 *  3. she waves back and answers; he answers back, his hand open as he talks;
 *  4. her phone rings (ripples from it at her hip, "CTM Team calling…"); she
 *     lifts it to her ear and talks with them a while (her lines, and theirs
 *     from her phone), then says bye and lowers it;
 *  5. she holds her hand out to the contact note and names each way to reach
 *     us (call, mail, visit), a stroke of highlighter sweeping behind each in
 *     turn; then lowers her hand.
 * Each gesture is one of their drawn poses (`data-pose="<name>"` in each actor,
 * swapped in, with `data-pose-over` for a hand over the head), a moving hand
 * (`data-part="hand-<pose>"`) turning at the wrist: a wave, a beat as they talk.
 * Also: `data-actor="lead" | "producer"` (each wraps one of them, their floor
 * shadow and their bubbles), their mouths (`data-part="mouth-small" | "mouth-wide"`),
 * her phone's ring (`data-part="phone-ring"`, its `"ripple"`s), the bubbles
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
      gsap.set([lead, producer], { transformOrigin: "50% 100%" });
      gsap.set(bubbles, { autoAlpha: 0, scale: 0.6 });

      const t = gsap.timeline({ repeat: -1, repeatDelay: 3, delay: 1, paused: true });

      /** A line in a bubble, `who`'s mouth moving with it (none: the caller's, from her phone). */
      const say = (who: HTMLElement | null, id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
        if (!who) return;
        const [small, wide] = ["small", "wide"].map((k) => all(`[data-part="mouth-${k}"]`, who));
        talkFrames(t, small, wide, at + 0.15, Math.max(3, Math.floor((length - 0.45) / 0.23)));
      };

      /** Into one of `who`'s drawn poses (the others out), a quick dissolve, as a paper puppet's change of arm. */
      const pose = (who: HTMLElement, name: string, at: number) => {
        const poses = all("[data-pose]", who);
        const overs = all("[data-pose-over]", who);
        const into = poses.filter((p) => p.dataset.pose === name).concat(overs.filter((p) => p.dataset.poseOver === name));
        const out = poses.filter((p) => p.dataset.pose !== name).concat(overs.filter((p) => p.dataset.poseOver !== name));
        t.to(into, { opacity: 1, duration: 0.16, ease: "power1.out" }, at).to(out, { opacity: 0, duration: 0.16, ease: "power1.in" }, at + 0.04);
      };
      const hand = (who: HTMLElement, name: string) => all(`[data-part="hand-${name}"]`, who);
      /** A wave: the raised hand rocking at the wrist, `times` times, easing to a stop. */
      const wave = (who: HTMLElement, at: number, times: number) => {
        const h = hand(who, "wave");
        t.fromTo(h, { rotation: 0 }, { rotation: -13, duration: 0.16, ease: "sine.out" }, at)
          .to(h, { rotation: 13, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: times * 2 - 2 }, at + 0.16)
          .to(h, { rotation: 0, duration: 0.2, ease: "sine.inOut" }, at + 0.16 + 0.3 * (times * 2 - 1));
        return at + 0.36 + 0.3 * (times * 2 - 1);
      };
      /** A beat of a gesturing hand as they speak: a small dip and back, now and then. */
      const beats = (who: HTMLElement, name: string, at: number, length: number, size = 6) => {
        const h = hand(who, name);
        for (let s = at + 0.2; s < at + length - 0.5; s += 0.9) t.to(h, { rotation: size, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 1 }, s);
      };
      const marks = (kind: string) => gsap.utils.toArray<HTMLElement>(`[data-contact-mark="${kind}"]`, el.closest("footer") ?? el);

      // 1. she talks about the board
      say(lead, "lead-0", 0, 2.4);
      say(lead, "lead-1", 2.9, 2.4);

      // 2. he raises his hand and waves to her
      pose(producer, "wave", 5.5);
      const heDone = wave(producer, 5.75, 3);
      say(producer, "producer-hello", 5.8, 1.9);
      pose(producer, "rest", Math.max(heDone, 7.8) + 0.05);

      // 3. she waves back and answers; he answers back, his hand open as he talks
      pose(lead, "wave", 8.1);
      const sheDone = wave(lead, 8.35, 2);
      say(lead, "lead-reply", 8.3, 2.2);
      pose(lead, "rest", Math.max(sheDone, 10.4) + 0.05);
      pose(producer, "talk", 10.7);
      say(producer, "producer-bye", 10.8, 1.9);
      beats(producer, "talk", 10.8, 1.9, -7);
      pose(producer, "rest", 12.85);

      // 4. her phone rings: ripples from it and who's calling; she lifts it to her ear and they talk a
      // while; she says bye and lowers it
      const ring = all('[data-part="phone-ring"]', lead);
      const ripples = all('[data-part="ripple"]', lead);
      const RING = 13.4;
      t.fromTo(ring, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, RING)
        .fromTo(ripples, { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, ease: "power1.out", stagger: { each: 0.3, repeat: 1 } }, RING)
        .to(lead, { rotation: -1.2, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: 1, repeatDelay: 0.6 }, RING + 0.2)
        .to(ring, { autoAlpha: 0, duration: 0.2 }, RING + 1.9);
      pose(lead, "call", RING + 2);
      let at = RING + 2.45;
      footerContent.scene.call.forEach(({ who, line }, i) => {
        const length = Math.max(1.7, line.length * 0.065);
        say(who === "lead" ? lead : null, `call-${i}`, at, length);
        // listening: a small nod
        if (who !== "lead") t.to(lead, { rotation: 0.8, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, at + length * 0.5);
        at += length + 0.4;
      });
      pose(lead, "rest", at);

      // 5. she holds her hand out to the contact note and names each way to reach us, the highlighter
      // sweeping in behind each as she does
      const POINT = at + 0.8;
      pose(lead, "present", POINT);
      (["call", "mail", "visit"] as const).forEach((kind, i) => {
        const s = POINT + 0.3 + i * 2.8;
        t.fromTo(marks(kind), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, s + 0.2)
          .to(marks(kind), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.35, ease: "power1.in" }, s + 2.4)
          .set(marks(kind), { transformOrigin: "0% 50%" }, s + 2.76);
        say(lead, `lead-${kind}`, s, 2.4);
        beats(lead, "present", s, 2.4, 5);
      });
      pose(lead, "rest", POINT + 0.3 + 3 * 2.8);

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
