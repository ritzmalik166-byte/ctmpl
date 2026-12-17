"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** A brass call button for moving the row of floors. */
const ARROW =
  "flex size-9 items-center justify-center rounded-full border-[1.5px] border-[#c9a472] bg-[#2a231c] text-[#ffcf7a] shadow-[0_6px_14px_rgb(61_41_20/0.2)] transition-[opacity,box-shadow] duration-200 enabled:hover:shadow-[0_0_0_3px_rgb(201_164_114/0.45),0_0_14px_2px_rgb(255_214_150/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a472] disabled:cursor-default disabled:opacity-35";

/**
 * The lift's floors in one row that slides sideways: swipe or scroll it, or use
 * the brass arrows above the board. It starts with this floor's plate in view.
 */
function ElevatorSlider({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // bring this floor's plate into view (sideways only, so the page doesn't jump)
    const here = el.querySelector<HTMLElement>('[data-here="true"]')?.closest("li");
    if (here) el.scrollLeft = here.offsetLeft - (el.clientWidth - here.offsetWidth) / 2;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const plate = el.querySelector("li");
    const step = plate ? plate.offsetWidth + 12 : el.clientWidth / 2;
    el.scrollBy({ left: dir * step * Math.max(1, Math.floor(el.clientWidth / step) - 1), behavior: "smooth" });
  };

  return (
    <>
      <div className="absolute -top-[48px] left-0 flex gap-2">
        <button type="button" aria-label="Previous floors" disabled={edges.start} onClick={() => move(-1)} className={ARROW}>
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" aria-label="Next floors" disabled={edges.end} onClick={() => move(1)} className={ARROW}>
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="relative rounded-lg border-[1.5px] border-[#c9a472]">
        <ul
          ref={track}
          className="flex snap-x snap-mandatory scroll-px-[8.5px] gap-3 overflow-x-auto overscroll-x-contain px-[8.5px] py-[10.5px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </ul>
        {/* the row fades at an edge with more floors past it */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 w-10 rounded-l-lg bg-linear-to-r from-[#3a3128] to-transparent transition-opacity duration-300",
            edges.start && "opacity-0",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-lg bg-linear-to-l from-[#3a3128] to-transparent transition-opacity duration-300",
            edges.end && "opacity-0",
          )}
        />
      </div>
    </>
  );
}

export default ElevatorSlider;
