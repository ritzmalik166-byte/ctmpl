"use client";

import type { ReactNode } from "react";
import { useInTrayReveal } from "../animations/InTray.Reveal";

/** The in-tray <section>, carrying its scroll entrance and the tray's hover (see useInTrayReveal). */
function InTrayReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useInTrayReveal<HTMLElement>();
  return (
    <section ref={ref} id="in-tray" className={className}>
      {children}
    </section>
  );
}

export default InTrayReveal;
