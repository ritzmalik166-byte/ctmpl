"use client";

import type { ReactNode } from "react";
import { useVisitorRegisterReveal } from "../animations/VisitorRegister.Reveal";

/** The visitor register's <section>: tags hung up, the register opened and signed with the scroll (see useVisitorRegisterReveal). */
function VisitorRegisterReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useVisitorRegisterReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default VisitorRegisterReveal;
