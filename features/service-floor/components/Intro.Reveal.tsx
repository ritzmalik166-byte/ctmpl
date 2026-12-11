"use client";

import type { ReactNode } from "react";
import { useIntroReveal } from "../animations/Intro.Reveal";

/** The introduction's <section>, carrying its scroll entrance (see useIntroReveal). */
function IntroReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useIntroReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default IntroReveal;
