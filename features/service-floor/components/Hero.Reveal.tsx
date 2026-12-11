"use client";

import type { ReactNode } from "react";
import { useHeroReveal } from "../animations/Hero.Reveal";

/** The floor hero's <section>, carrying its entrance (see useHeroReveal). */
function HeroReveal({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const ref = useHeroReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default HeroReveal;
