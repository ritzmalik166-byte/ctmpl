"use client";

import type { ReactNode } from "react";
import { useOfferReveal } from "../animations/Offer.Reveal";

/** The "What we offer" <section>, carrying its scroll entrance and card hover (see useOfferReveal). */
function OfferReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useOfferReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default OfferReveal;
