"use client";

import type { ReactNode } from "react";
import { useRatesReveal } from "../animations/Rates.Reveal";

/** The rates <section>, carrying its printing-press entrance (see useRatesReveal). */
function RatesReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRatesReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default RatesReveal;
