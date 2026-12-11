"use client";

import type { ReactNode } from "react";
import { useMeetingRoomReveal } from "../animations/MeetingRoom.Reveal";

/** The meeting room's <section>: the door swinging open, chalk writing and the flipping sign (see useMeetingRoomReveal). */
function MeetingRoomReveal({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const ref = useMeetingRoomReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

export default MeetingRoomReveal;
