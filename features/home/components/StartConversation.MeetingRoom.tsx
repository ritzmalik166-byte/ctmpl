"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { useBookingSequence } from "../animations/StartConversation.Booking";
import { BookingForm, type BookingRequest, type BookingStatus } from "./StartConversation.BookingForm";
import { currentPage, postJson } from "@/lib/enquiry/client";
import { MeetingRoomDoor } from "./StartConversation.Door";
import { ReachingArm } from "./StartConversation.ReachingArm";
import { DOOR_BUSY_EVENT } from "../animations/StartConversation.WindowCat";

/** The button's loading shows at least this long (s), so a quick answer doesn't just flash. */
const MIN_SENDING_SECONDS = 0.9;

/**
 * The meeting room and its booking clipboard (Figma 75:325 / 75:326, px of the
 * 1440 section). Sending a request: the button shows paper-craft loading,
 * then (from lg up) the door opens a little, a hand reaches out from behind
 * it and tears the request off the board, takes it inside and the door
 * closes; below lg there's no door, the request is just torn off the board; a "room booked" note is clipped
 * on (see useBookingSequence). The note can be taken off to send another.
 * The request is checked, verified by a one-time code (SMS for India, email
 * for UAE / UK / Singapore / USA) and sent to POST /api/enquiries (saved,
 * shown in the dashboard, passed to the CRM); the hand only takes it once it's in.
 */
export function MeetingRoom({ className }: { className?: string }) {
  const { scene, takeRequest, showBooked, clearBooked } = useBookingSequence();
  const [status, setStatus] = useState<BookingStatus>("idle");
  const [sheetKey, setSheetKey] = useState(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /** Tells the cat in the door's window to keep out of sight (see useWindowCat). */
  const doorBusy = (busy: boolean) => window.dispatchEvent(new CustomEvent(DOOR_BUSY_EVENT, { detail: busy }));

  const send = async (request: BookingRequest) => {
    doorBusy(true);
    setStatus("sending");
    const [result] = await Promise.all([postJson("/api/enquiries", { form: "meeting-room", ...request, page: currentPage() }), new Promise((done) => setTimeout(done, MIN_SENDING_SECONDS * 1000))]);
    if (!alive.current) return result;
    if (!result.ok) {
      doorBusy(false);
      setStatus("idle");
      return result;
    }
    setStatus("taking");
    await takeRequest();
    doorBusy(false);
    if (!alive.current) return result;
    showBooked();
    setStatus("booked");
    return result;
  };

  const another = async () => {
    await clearBooked();
    if (!alive.current) return;
    setSheetKey((k) => k + 1); // a fresh form on the board
    setStatus("idle");
  };

  return (
    // the scene: below lg just the board (as wide as the screen allows, up to
    // its 580.67; no door), lg the Figma layout at 78% (door and board both, so the
    // hand still meets the board's clip), xl the Figma layout
    <div ref={scene} className={cn("relative mx-auto h-[547px] w-full max-w-[580.67px] lg:h-[540px] lg:max-w-none lg:w-[912px] xl:absolute xl:inset-0 xl:h-auto xl:w-auto", className)}>
      <MeetingRoomDoor booked={status === "booked"}>
        <ReachingArm />
      </MeetingRoomDoor>
      <BookingForm status={status} sheetKey={sheetKey} onSubmit={send} onAnother={another} className="absolute top-[15px] left-0 w-full lg:top-[77.22px] lg:left-[458.64px] lg:w-[580.67px] lg:origin-top-left lg:scale-78 xl:top-[489px] xl:left-[749px] xl:scale-100" />
    </div>
  );
}
