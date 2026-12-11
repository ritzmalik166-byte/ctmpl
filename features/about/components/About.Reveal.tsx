"use client";

import type { ReactNode } from "react";
import { useAboutReveal, type AboutKind } from "../animations/About.Reveal";

/** An About section's <section>, carrying its scroll entrance, parallax and card hovers (see useAboutReveal). */
function AboutReveal({ kind, id, className, children }: { kind: AboutKind; id: string; className?: string; children: ReactNode }) {
  const ref = useAboutReveal<HTMLElement>(kind);
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default AboutReveal;
