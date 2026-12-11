"use client";

import type { ReactNode } from "react";
import { useElevatorReveal } from "../animations/Elevator.Reveal";

/** The lift section's <section>: the doors, the floor display and taking the lift (see useElevatorReveal). */
function ElevatorReveal({ current, className, children }: { current: number; className?: string; children: ReactNode }) {
  const ref = useElevatorReveal<HTMLElement>(current);
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default ElevatorReveal;
