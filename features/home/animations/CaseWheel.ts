"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** How fast the wheel turns by itself (degrees a second), and how long an arrow's turn takes (seconds). */
const DRIFT = 5;
const SPIN = 0.85;

export type WheelApi = { spin: (dir: number) => void; goTo: (index: number) => void };

/**
 * The case-file wheel: the cards (`[data-wheel-card]`, `slots` of them, the
 * filtered cases laid round it, `unique` different ones) stand round a ring on
 * the turntable and it turns slowly by itself, the cards coming round to the
 * front and going away behind (smaller, turned, faded). An arrow turns it one
 * card on, quickly; a dot (`[data-wheel-dot]`) turns it to that case. Pointing
 * at a card holds the wheel still (so it can be read); it can be dragged round
 * too. Only turns while on screen; with reduced motion it only turns when asked.
 * Re-laid whenever `layoutKey` changes (a new filter): the cards deal in.
 */
export function useCaseWheel(stageRef: RefObject<HTMLElement | null>, slots: number, unique: number, layoutKey: string) {
  const api = useRef<WheelApi>({ spin: () => {}, goTo: () => {} });

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage || !slots) return;
      const section = stage.closest("section") ?? stage;
      const cards = gsap.utils.toArray<HTMLElement>("[data-wheel-card]", stage);
      const dots = gsap.utils.toArray<HTMLElement>("[data-wheel-dot]", section);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const step = 360 / slots;
      const s = { angle: 0, speed: 0, held: false, visible: false, busy: false, radius: 0, front: -1 };
      let tween: gsap.core.Tween | null = null;

      const measure = () => {
        const w = stage.clientWidth;
        const card = cards[0]?.offsetWidth ?? 240;
        // wide enough that the cards either side of the front one clear it
        s.radius = gsap.utils.clamp(card * 1.2, card * 1.6, w * 0.4);
      };

      const layout = () => {
        for (let i = 0; i < cards.length; i++) {
          let deg = (i * step + s.angle) % 360;
          if (deg > 180) deg -= 360;
          if (deg <= -180) deg += 360;
          const rad = (deg * Math.PI) / 180;
          const c = Math.cos(rad);
          const x = s.radius * Math.sin(rad);
          const z = -s.radius * (1 - c) * 1.5;
          const y = (1 - c) * -18;
          const card = cards[i];
          const opacity = gsap.utils.clamp(0, 1, (c + 0.1) / 0.5);
          card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(deg * 0.35).toFixed(2)}deg)`;
          card.style.opacity = opacity.toFixed(3);
          card.style.zIndex = String(Math.round(c * 100) + 100);
          card.style.visibility = opacity < 0.02 ? "hidden" : "visible";
          card.style.pointerEvents = c > 0.55 ? "auto" : "none";
        }
        // the dot of the case at the front
        const slot = (((Math.round(-s.angle / step) % slots) + slots) % slots) % unique;
        if (slot !== s.front) {
          s.front = slot;
          dots.forEach((d, i) => d.toggleAttribute("data-active", i === slot));
          cards.forEach((c, i) => c.toggleAttribute("data-front", i === ((Math.round(-s.angle / step) % slots) + slots) % slots));
        }
      };

      const turnTo = (angle: number, duration = SPIN) => {
        tween?.kill();
        s.busy = true;
        tween = gsap.to(s, {
          angle,
          duration: reduced ? 0.01 : duration,
          ease: "power3.out",
          onUpdate: layout,
          onComplete: () => {
            s.busy = false;
            tween = null;
          },
        });
      };
      const nearest = () => Math.round(-s.angle / step);
      api.current = {
        spin: (dir) => turnTo(-(nearest() + dir) * step),
        goTo: (index) => {
          // the nearest slot holding that case
          const here = nearest();
          let best = here;
          let bestGap = Infinity;
          for (let k = here - slots; k <= here + slots; k++) {
            if ((((k % slots) + slots) % slots) % unique === index && Math.abs(k - here) < bestGap) {
              best = k;
              bestGap = Math.abs(k - here);
            }
          }
          turnTo(-best * step, SPIN + 0.15 * Math.min(bestGap, 3));
        },
      };

      measure();
      layout();

      // the cards deal in, one after another from the front
      if (!reduced) {
        const inner = cards.map((c) => c.querySelector("[data-wheel-inner]"));
        gsap.fromTo(inner, { y: 60, autoAlpha: 0, rotation: () => gsap.utils.random(-6, 6) }, { y: 0, autoAlpha: 1, rotation: 0, duration: 0.7, ease: "back.out(1.4)", stagger: 0.06 });
      }

      // the slow turn
      const tick = (_: number, deltaMs: number) => {
        if (!s.visible || reduced || s.busy) return;
        const dt = Math.min(deltaMs, 50) / 1000;
        s.speed += ((s.held ? 0 : DRIFT) - s.speed) * Math.min(1, dt * (s.held ? 5 : 1.2));
        s.angle -= s.speed * dt;
        layout();
      };
      gsap.ticker.add(tick);
      const trigger = ScrollTrigger.create({ trigger: stage, start: "top bottom", end: "bottom top", onToggle: (self) => (s.visible = self.isActive) });

      // pointing at a card holds the wheel
      const hold = (e: Event) => (s.held = e.type === "pointerenter" || e.type === "focusin");
      for (const c of cards) for (const t of ["pointerenter", "pointerleave", "focusin", "focusout"]) c.addEventListener(t, hold);

      // dragging it round (a drag doesn't click the card it started on)
      let drag: { x: number; angle: number; moved: boolean } | null = null;
      const down = (e: PointerEvent) => {
        if ((e.target as Element).closest("button")) return;
        tween?.kill();
        s.busy = true;
        drag = { x: e.clientX, angle: s.angle, moved: false };
      };
      const move = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 6) drag.moved = true;
        s.angle = drag.angle + (dx / (cards[0]?.offsetWidth || 240)) * step * 0.9;
        layout();
      };
      const up = () => {
        if (!drag) return;
        const moved = drag.moved;
        drag = null;
        if (moved) {
          const block = (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
          };
          stage.addEventListener("click", block, { capture: true, once: true });
          window.setTimeout(() => stage.removeEventListener("click", block, { capture: true }), 50);
        }
        turnTo(-nearest() * step, 0.6);
      };
      stage.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);

      const resize = () => {
        measure();
        layout();
      };
      window.addEventListener("resize", resize);

      return () => {
        tween?.kill();
        gsap.ticker.remove(tick);
        trigger.kill();
        for (const c of cards) for (const t of ["pointerenter", "pointerleave", "focusin", "focusout"]) c.removeEventListener(t, hold);
        stage.removeEventListener("pointerdown", down);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        window.removeEventListener("resize", resize);
      };
    },
    { dependencies: [layoutKey, slots, unique], revertOnUpdate: true }
  );

  return api;
}
