"use client";

import type { ReactNode } from "react";
import { useOpenPositionsReveal } from "../animations/OpenPositions.Reveal";

/** The open-positions <section>, carrying its scroll entrance and the stacking briefs (see useOpenPositionsReveal). */
function OpenPositionsReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useOpenPositionsReveal<HTMLElement>();
  return (
    <section ref={ref} id="open-positions" className={className}>
      {children}
    </section>
  );
}

export default OpenPositionsReveal;
