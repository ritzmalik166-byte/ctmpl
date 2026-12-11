"use client";

import type { ReactNode } from "react";
import { useDirectoryReveal } from "../animations/Directory.Reveal";

/** The <section> of the building directory, carrying its scroll entrance and hovers (see useDirectoryReveal). */
function DirectoryReveal({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const ref = useDirectoryReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default DirectoryReveal;
