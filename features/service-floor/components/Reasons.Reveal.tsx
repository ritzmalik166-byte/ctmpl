"use client";

import type { ReactNode } from "react";
import { useReasonsReveal } from "../animations/Reasons.Reveal";

/** The "Why choose us" <section>, carrying its scroll entrance and the notes' motion (see useReasonsReveal). */
function ReasonsReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useReasonsReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default ReasonsReveal;
