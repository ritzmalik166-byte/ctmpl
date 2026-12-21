"use client";

import type { ReactNode } from "react";
import { useMeetingRoomReveal } from "../animations/MeetingRoom.Reveal";
import { useMeetingRoomRegister } from "../animations/MeetingRoom.Register";

type Props = { id?: string; className?: string; children: ReactNode };

/** The door: swinging open, chalk writing and the flipping sign (see useMeetingRoomReveal). */
function DoorReveal({ id, className, children }: Props) {
  const ref = useMeetingRoomReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

/** The visitor pass ("Sign the register"): printed, typed and stamped (see useMeetingRoomRegister). */
function RegisterReveal({ id, className, children }: Props) {
  const ref = useMeetingRoomRegister<HTMLElement>();
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}

/** The meeting room's <section>, animated as the door (default) or as the visitor pass. */
function MeetingRoomReveal({ variant = "door", ...props }: Props & { variant?: "door" | "register" }) {
  return variant === "register" ? <RegisterReveal {...props} /> : <DoorReveal {...props} />;
}

export default MeetingRoomReveal;
