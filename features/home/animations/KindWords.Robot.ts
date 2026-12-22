"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { breathe, usePuppet } from "./puppet";

gsap.registerPlugin(useGSAP);

/** Listening to Arjun (to its left): head tipped his way (its hand cupped at its ear), a lean towards him. */
const LISTEN = { head: { rotation: -2.5 }, robot: { rotation: -1.2 } };
/** Talking to us: its head is drawn tilted (eye line and mouth about 17° up to the right), so turned this far it faces straight ahead. */
const FACE_FORWARD = 17;
/** Its forearm turns at the elbow: opened away from its ear to explain, and the reach on each point. */
const ARM = { open: -22, reach: [-24, -16, -28] };

/** The robot at rest: it breathes, and now and then it blinks (its eyes squash shut for a moment). */
export function useRobotIdle() {
  return usePuppet((q) => {
    const eyes = q("eye");
    const blinking = gsap
      .timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 2.2, delay: 1 })
      .to(eyes, { scaleY: 0.08, duration: 0.07, ease: "power1.in" })
      .to(eyes, { scaleY: 1, duration: 0.1, ease: "power1.out" }, "+=0.05")
      .to({}, { duration: () => gsap.utils.random(0.4, 2.4) });
    return [breathe(q("robot")), blinking];
  });
}

/**
 * The robot listens to each testimonial (each change of `signal`), then talks
 * it over.
 *  - Listening (`listen` s): it leans in towards Arjun and tips its head his
 *    way, nods along now and then ("go on") and taps its head with its
 *    fingers, thinking it over.
 *  - Talking (`talk` s): it straightens up and looks straight ahead at us (its
 *    head and neck come back level, its eyes turn from Arjun to us) and speaks in phrases, its mouth opening
 *    and closing on the line of its mouth in a natural rhythm with short
 *    pauses; its hand comes away from its head and explains, open, beating
 *    with its words and reaching out on each point; small nods mark them. Then
 *    the hand goes back up to its head.
 * A new signal takes over from wherever the last one left off.
 */
export function useRobotReaction(signal: number, listen: number, talk: number) {
  const ref = useRef<HTMLDivElement>(null);
  const current = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!signal || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = (part: string) => gsap.utils.toArray<Element>(`[data-part="${part}"]`, el);
      const [robot, head, arm, mouth, lookAhead] = [q("robot"), q("head"), q("arm"), q("robot-mouth"), q("eye-forward")];

      current.current?.kill();
      const tl = (current.current = gsap.timeline({ delay: 0.2 }));
      const settle = { duration: 0.7, ease: "power2.inOut" };
      const r = gsap.utils.random;

      // ---- listening ----
      gsap.set(mouth, { scaleY: 0, transformOrigin: "50% 50%" }); // (about its centre, on the line)
      tl.to(head, { ...LISTEN.head, y: 0, ...settle }, 0).to(robot, { ...LISTEN.robot, ...settle }, 0.1).to(arm, { rotation: 0, ...settle }, 0)
        .to(lookAhead, { opacity: 0, duration: 0.25 }, 0); // eyes on Arjun
      for (let at = 1.3; at < listen - 1.4; at += r(1.8, 2.6)) {
        tl.to(head, { rotation: LISTEN.head.rotation + 1.6, y: 1, duration: 0.28, ease: "sine.inOut", yoyo: true, repeat: 1 }, at);
      }
      for (let at = 2.2; at < listen - 1.4; at += r(2.6, 3.4)) {
        tl.to(arm, { rotation: 1.2, duration: 0.12, ease: "sine.inOut", yoyo: true, repeat: 3 }, at);
      }

      // ---- talking it over ----
      const t0 = listen;
      // it straightens up and looks straight ahead (head and neck level), and its hand comes away from
      // its head, open, ready to explain
      tl.to(robot, { rotation: 0, ...settle }, t0 - 0.35)
        .to(head, { rotation: FACE_FORWARD, y: 0, ...settle }, t0 - 0.35)
        .to(lookAhead, { opacity: 1, duration: 0.3, ease: "power1.out" }, t0 - 0.2) // eyes straight ahead, at us
        .to(arm, { rotation: ARM.open, duration: 0.55, ease: "power2.out" }, t0);

      // phrases: the mouth opens and closes, syllable by syllable, with a breath between phrases
      let t = t0 + 0.35;
      const end = t0 + talk - 0.7;
      let point = 0;
      while (t < end - 0.4) {
        const syllables = Math.round(r(4, 7));
        // each phrase is one point: the hand reaches out on it and beats with the words
        const reach = ARM.reach[point % 3];
        tl.to(arm, { rotation: reach, duration: 0.35, ease: "power2.out" }, t);
        // a small nod as it makes the point (it keeps looking straight ahead)
        tl.to(head, { y: 1.2, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 1 }, t + 0.05);
        for (let k = 0; k < syllables && t < end; k++) {
          const d = r(0.09, 0.15);
          tl.to(mouth, { scaleY: r(0.45, 1), duration: d, ease: "sine.out" }, t).to(mouth, { scaleY: r(0.05, 0.25), duration: d, ease: "sine.in" }, t + d);
          // a beat of the hand on every other syllable
          if (k % 2 === 1) tl.to(arm, { rotation: `+=${r(3, 5)}`, duration: 0.12, ease: "sine.inOut", yoyo: true, repeat: 1 }, t);
          t += d * 2 + r(0, 0.05);
        }
        tl.to(mouth, { scaleY: 0, duration: 0.1 }, t);
        t += r(0.28, 0.42); // a breath
        point++;
      }
      // done: the mouth closes, the hand goes back up to its head, it settles
      tl.to(mouth, { scaleY: 0, duration: 0.15 }, end)
        .to(lookAhead, { opacity: 0, duration: 0.35 }, end + 0.2)
        .to(arm, { rotation: 0, duration: 0.7, ease: "power2.inOut" }, end)
        .to(head, { rotation: 0, y: 0, ...settle }, end)
        .to(robot, { rotation: 0, ...settle }, end);
    },
    { scope: ref, dependencies: [signal, listen, talk] }
  );

  return ref;
}

/**
 * The robot's reply bubble: it appears as the robot starts talking (after
 * `listen` s) and goes again just before the next story (after `listen + talk`).
 * Its points are ticked off one by one as it says them.
 */
export function useRobotReply(signal: number, listen: number, talk: number) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const points = gsap.utils.toArray<Element>("[data-part='reply-point']", el);
      if (!signal) return void gsap.set(el, { opacity: 0, scale: 0.6 });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { opacity: 0 });
        return void gsap.set(el, { opacity: 1, scale: 1, delay: listen });
      }
      const tl = gsap.timeline({ delay: 0.2 });
      tl.set(el, { opacity: 0, scale: 0.6, transformOrigin: "0% 100%" })
        .set(points, { opacity: 0, x: -6 })
        .to(el, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, listen)
        .to(points, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out", stagger: (talk - 1.4) / Math.max(1, points.length) }, listen + 0.35)
        .to(el, { opacity: 0, scale: 0.8, duration: 0.3, ease: "power2.in" }, listen + talk - 0.4);
      return () => void tl.kill();
    },
    { scope: ref, dependencies: [signal, listen, talk] }
  );
  return ref;
}
