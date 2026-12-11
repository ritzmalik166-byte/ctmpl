"use client";

import type { ReactNode } from "react";
import { useCabinetReveal } from "../animations/Cabinet.Reveal";

/** The "Most read" <section>, carrying its scroll entrance (see useCabinetReveal). */
function CabinetReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useCabinetReveal<HTMLElement>();
  return (
    <section ref={ref} id="most-read" className={className}>
      {children}
    </section>
  );
}

export default CabinetReveal;
