"use client";

import type { ReactNode } from "react";
import { useWhyChooseUsReveal } from "../animations/WhyChooseUs.Reveal";

/** The <section> of "Why choose our services", carrying its scroll entrance and hovers (see useWhyChooseUsReveal). */
function WhyChooseUsReveal({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const ref = useWhyChooseUsReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default WhyChooseUsReveal;
