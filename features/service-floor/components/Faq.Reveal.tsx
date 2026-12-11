"use client";

import type { ReactNode } from "react";
import { useFaqReveal } from "../animations/Faq.Reveal";

/** The FAQ <section>, carrying its scroll entrance and floating question marks (see useFaqReveal). */
function FaqReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useFaqReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default FaqReveal;
