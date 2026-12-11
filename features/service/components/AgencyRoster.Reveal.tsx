"use client";

import type { ReactNode } from "react";
import { useAgencyRosterReveal } from "../animations/AgencyRoster.Reveal";

/** The <section> of the "What an ad agency does" section, carrying its scroll entrance and hovers (see useAgencyRosterReveal). */
function AgencyRosterReveal({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const ref = useAgencyRosterReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default AgencyRosterReveal;
