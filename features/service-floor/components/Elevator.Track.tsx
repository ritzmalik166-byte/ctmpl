"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** How often the row moves on by one plate (ms). */
const STEP_EVERY = 3000;

/**
 * The lift board's plates. On desktop (lg+) a 5 × 2 grid; on tablets and phones one row
 * that slides: it moves on by a plate every 3 s (back to the first after the last),
 * and can be swiped (touch) or dragged with the mouse (grab cursor). A drag never
 * counts as a click on a plate. It waits while the pointer is over it or after
 * someone slides it, and doesn't move by itself for reduced motion.
 */
function ElevatorTrack({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const slider = window.matchMedia("(max-width: 63.999rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = () => [...track.children] as HTMLElement[];
    const maxScroll = () => track.scrollWidth - track.clientWidth;
    let lastTouch = 0;
    let hovering = false;
    let drag: { x: number; left: number; moved: boolean; id: number } | null = null;

    // start with this floor's plate in view
    const here = items().find((li) => li.querySelector('[aria-current="page"]'));
    if (slider.matches && here) track.scrollLeft = Math.min(here.offsetLeft - items()[0].offsetLeft, maxScroll());

    const tick = window.setInterval(() => {
      if (!slider.matches || still.matches || hovering || drag || document.hidden) return;
      if (Date.now() - lastTouch < STEP_EVERY) return;
      const start = items()[0]?.offsetLeft ?? 0;
      const next = items().find((li) => li.offsetLeft - start > track.scrollLeft + 2);
      const left = !next || track.scrollLeft >= maxScroll() - 2 ? 0 : next.offsetLeft - start;
      track.scrollTo({ left, behavior: "smooth" });
    }, STEP_EVERY);

    const touched = () => (lastTouch = Date.now());
    const onDown = (e: PointerEvent) => {
      touched();
      if (e.pointerType !== "mouse" || e.button !== 0 || !slider.matches) return;
      drag = { x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        track.setPointerCapture(e.pointerId);
        track.style.scrollSnapType = "none";
        track.style.cursor = "grabbing";
      }
      if (drag.moved) track.scrollLeft = drag.left - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      touched();
      if (!moved) return;
      track.style.cursor = "";
      // settle on the nearest plate, then hand back to scroll snapping
      const start = items()[0]?.offsetLeft ?? 0;
      const nearest = items().reduce((best, li) => (Math.abs(li.offsetLeft - start - track.scrollLeft) < Math.abs(best.offsetLeft - start - track.scrollLeft) ? li : best));
      track.scrollTo({ left: Math.min(nearest.offsetLeft - start, maxScroll()), behavior: "smooth" });
      window.setTimeout(() => (track.style.scrollSnapType = ""), 400);
      // the click that ends a drag doesn't open a floor
      track.addEventListener("click", (c) => (c.preventDefault(), c.stopPropagation()), { capture: true, once: true });
    };
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hovering = true);
    const onLeave = () => (hovering = false);
    const noGhost = (e: DragEvent) => e.preventDefault();

    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", onUp);
    track.addEventListener("pointercancel", onUp);
    track.addEventListener("pointerenter", onEnter);
    track.addEventListener("pointerleave", onLeave);
    track.addEventListener("wheel", touched, { passive: true });
    track.addEventListener("touchstart", touched, { passive: true });
    track.addEventListener("dragstart", noGhost);
    return () => {
      window.clearInterval(tick);
      track.removeEventListener("pointerdown", onDown);
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", onUp);
      track.removeEventListener("pointercancel", onUp);
      track.removeEventListener("pointerenter", onEnter);
      track.removeEventListener("pointerleave", onLeave);
      track.removeEventListener("wheel", touched);
      track.removeEventListener("touchstart", touched);
      track.removeEventListener("dragstart", noGhost);
    };
  }, []);

  return (
    <ul ref={ref} aria-label="Floors" className={className}>
      {children}
    </ul>
  );
}

export default ElevatorTrack;
