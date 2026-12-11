"use client";

import { useEffect, useRef } from "react";

/**
 * A red pencil line across the top of the screen that grows as you read the
 * article (from its top to its end), with a small paper plane riding its tip.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = document.getElementById(targetId);
    const el = bar.current;
    if (!target || !el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      el.style.setProperty("--p", String(p));
      el.toggleAttribute("data-on", rect.top < window.innerHeight * 0.4 && p < 1);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [targetId]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] opacity-0 transition-opacity duration-300 data-on:opacity-100"
      style={{ "--p": 0 } as React.CSSProperties}
    >
      <div className="h-full origin-left scale-x-(--p) bg-[linear-gradient(90deg,#c2603e,#e53926)]" />
    </div>
  );
}
