import type { CSSProperties, ReactNode } from "react";
import { MeetingRoomInside } from "./StartConversation.MeetingRoomInside";

/** The doorway (where the door sits) inside the door's 495 × 674 box, and the leaf's size. */
const LEAF = { left: 49.5, top: 49.5, width: 396, height: 625.5 };

/** Polished brass: warm gold with a bright sheen across it. */
const BRASS = "bg-[linear-gradient(135deg,#f6dc94_0%,#c9973e_38%,#f1d081_55%,#a87726_100%)]";

/** A painted door's paint: deep forest green, the light falling off toward the hinge and the floor. */
const PAINT: CSSProperties = {
  backgroundColor: "#2e4a40",
  backgroundImage: [
    "linear-gradient(90deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 26%, rgba(255,240,215,0.07) 72%, rgba(0,0,0,0.06) 100%)",
    "linear-gradient(180deg, rgba(255,240,215,0.06) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.16) 100%)",
  ].join(", "),
};

/** A raised, moulded panel on the door: a bevelled frame of light and shadow round a flat field. */
function Panel({ left, top, width, height }: { left: number; top: number; width: number; height: number }) {
  return (
    <div className="absolute" style={{ left, top, width, height }}>
      {/* the moulding: lit from the top left */}
      <span className="absolute inset-0 rounded-[2px] shadow-[inset_3px_3px_0_rgba(255,240,215,0.14),inset_-3px_-3px_0_rgba(0,0,0,0.35),1px_1px_0_rgba(255,240,215,0.08),-1px_-1px_0_rgba(0,0,0,0.3)]" />
      {/* the raised field */}
      <span className="absolute inset-[14px] rounded-[1px] bg-[linear-gradient(160deg,rgba(255,240,215,0.06),rgba(0,0,0,0.08))] shadow-[inset_-2px_-2px_0_rgba(255,240,215,0.1),inset_2px_2px_0_rgba(0,0,0,0.3),0_0_0_1px_rgba(0,0,0,0.15)]" />
    </div>
  );
}

/**
 * The door hanger on the lever: one side "Come in", the other "Booked". It
 * turns over (`booked`) once a request has gone in, and sways a little on the handle.
 */
function DoorHanger({ booked }: { booked: boolean }) {
  const face = "absolute inset-0 flex flex-col items-center rounded-[10px] px-2 pt-[44px] pb-[16px] text-center backface-hidden shadow-[0_8px_14px_-6px_rgba(10,20,15,0.6)]";
  const hole = <span className="absolute top-[8px] left-1/2 size-[26px] -translate-x-1/2 rounded-full bg-[#24392f] shadow-[inset_0_2px_3px_rgba(0,0,0,0.55)]" />;
  return (
    <div className="absolute top-[318px] left-[256px] h-[190px] w-[96px] perspective-[700px]">
      <div style={{ "--swing": "1.6deg", "--sway": "4.8s" } as CSSProperties} className="size-full origin-[48px_21px] animate-[sign-sway_var(--sway)_ease-in-out_infinite] motion-reduce:animate-none">
        <div className="relative size-full transform-3d transition-transform duration-700 ease-[cubic-bezier(.4,1.3,.5,1)]" style={{ transform: `rotateY(${booked ? 180 : 0}deg)` }}>
          <div className={`${face} bg-[#f6efe2]`}>
            {hole}
            <span className="mt-[4px] font-instrument text-[10px] leading-none font-bold tracking-[0.22em] text-[#b84530] uppercase">Meeting room</span>
            <span className="mt-[10px] font-instrument text-[25px] leading-[0.95] font-bold text-[#2b2420]">Come in</span>
            <span className="mt-[8px] h-[2px] w-[34px] rounded-full bg-[#e8b44c]" />
            <span className="mt-[9px] font-inter text-[10.5px] leading-[1.35] text-[#5c534c]">Ideas welcome. Bring yours.</span>
          </div>
          <div className={`${face} rotate-y-180 bg-[#b84530]`}>
            {hole}
            <span className="mt-[4px] font-instrument text-[10px] leading-none font-bold tracking-[0.22em] text-[#f6d9a8] uppercase">Meeting room</span>
            <span className="mt-[10px] font-instrument text-[25px] leading-[0.95] font-bold text-[#fbf5e8]">Booked</span>
            <span className="mt-[8px] h-[2px] w-[34px] rounded-full bg-[#e8b44c]" />
            <span className="mt-[9px] font-inter text-[10.5px] leading-[1.35] text-[#fbe9d8]">See you soon. We&apos;ll be in touch.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A brass sconce sitting on the top edge of the door frame (its base on the cornice cap), its warm light washing down. */
function Sconce({ left }: { left: number }) {
  return (
    <div aria-hidden="true" className="absolute top-[-41px]" style={{ left }}>
      {/* the light it throws: a soft fan washing down the wall, fading as it spreads, and a small halo at the bulb */}
      <span className="absolute top-[4px] left-1/2 h-[230px] w-[200px] -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(255,220,165,0.32)_0%,rgba(255,220,165,0.16)_35%,rgba(255,220,165,0.05)_70%,rgba(255,220,165,0)_100%)] blur-[6px]" />
      <span className="absolute top-[-14px] left-1/2 size-[64px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,232,190,0.55)_0%,rgba(255,220,165,0.18)_45%,rgba(255,220,165,0)_70%)]" />
      <span className={`absolute top-[18px] left-1/2 h-[14px] w-[22px] -translate-x-1/2 rounded-[3px] ${BRASS} shadow-[0_2px_3px_rgba(0,0,0,0.3)]`} />
      <span className="absolute top-0 left-1/2 h-[22px] w-[34px] -translate-x-1/2 rounded-t-[17px] rounded-b-[4px] bg-[linear-gradient(180deg,#fffaf0,#f6d9a0)] shadow-[0_0_6px_1px_rgba(255,214,150,0.55)]" />
    </div>
  );
}

/**
 * The meeting room door (495 × 674 at 161, 390 of the section), on the
 * section's own wall between two warm sconces. The door: a painted architrave round a
 * deep green panelled door, its glass lit warm from the room with "Meeting Room"
 * in gold leaf, brass hinges, a brass lever with a door hanger on it ("Come in",
 * turning over to "Booked") and a brass kick plate. It's cut into layers so it
 * can open: the warm room behind, the frame, whatever comes out of the room
 * (`children`, the reaching hand) and, in front, the door, hinged on its left
 * (`data-anim="leaf"`), which swings out toward us so a hand from the room
 * appears through the gap by the handle.
 *
 * Drawn at full size (the door's own px) and scaled as one piece with its
 * hand: xl 1:1 at its place; lg 65% beside the board. Not shown below lg
 * (there the form is simply filled in and torn off).
 */
export function MeetingRoomDoor({ children, booked = false }: { children?: ReactNode; booked?: boolean }) {
  return (
    <div data-sr="slide-left" className="absolute top-[9.5px] left-0 z-10 hidden h-[674px] w-[495px] origin-top-left scale-65 lg:block xl:top-[390px] xl:left-[161px] xl:scale-100">
      <Sconce left={22} />
      <Sconce left={473} />

      {/* the room beyond, seen as the door opens: the meeting room itself */}
      <div aria-hidden="true" className="absolute overflow-hidden bg-[#2e2520]" style={{ left: LEAF.left, top: LEAF.top, width: LEAF.width, height: LEAF.height }}>
        <MeetingRoomInside />
      </div>

      {/* the architrave: one painted casing round the doorway, standing a little proud of the wall. Its
          moulded steps run continuously round it and meet in 45° mitres at the top corners (border sides
          of different shades: lit from the top left), with a small cornice cap over the head */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* the casing itself: the two jambs and the head round the doorway (open in the middle, so the room shows when the door opens) */}
        <span className="absolute inset-0 shadow-[4px_8px_18px_-8px_rgba(40,32,24,0.35)]" />
        {[
          { left: 0, top: 0, width: LEAF.left, height: 674 },
          { left: LEAF.left + LEAF.width, top: 0, width: 495 - LEAF.left - LEAF.width, height: 674 },
          { left: LEAF.left, top: 0, width: LEAF.width, height: LEAF.top },
        ].map((r) => (
          <span
            key={`${r.left}-${r.width}`}
            className="absolute bg-linear-to-b from-[#f6f2ea] to-[#ebe4d8] bg-no-repeat"
            style={{ ...r, backgroundSize: "495px 674px", backgroundPosition: `${-r.left}px 0` }}
          />
        ))}
        {/* the outer bead */}
        <span className="absolute top-0 right-0 bottom-0 left-0 border-[3px] border-b-0 border-t-[#fffdf8] border-r-[#d8cebf] border-l-[#fbf8f2]" />
        {/* a groove, then the raised face */}
        <span className="absolute top-[12px] right-[12px] bottom-0 left-[12px] border-[2px] border-b-0 border-t-[#cfc5b4] border-r-[#fbf8f1] border-l-[#d3c9b9]" />
        <span className="absolute top-[15px] right-[15px] bottom-0 left-[15px] border-[3px] border-b-0 border-t-[#fffcf6] border-r-[#ddd4c6] border-l-[#fdfaf4]" />
        {/* the inner step down to the door: its faces turned toward the doorway, so the head one is in shade */}
        <span
          className="absolute border-[9px] border-b-0 border-t-[#cdc2b0] border-r-[#ece5d9] border-l-[#d6ccbc]"
          style={{ left: LEAF.left - 9, top: LEAF.top - 9, width: LEAF.width + 18, height: LEAF.height + 9 }}
        />
        {/* the reveal's shadow, falling onto the door from the frame */}
        <span className="absolute shadow-[inset_0_5px_6px_-4px_rgba(0,0,0,0.35),inset_5px_0_6px_-4px_rgba(0,0,0,0.25),inset_-5px_0_6px_-4px_rgba(0,0,0,0.2)]" style={{ left: LEAF.left, top: LEAF.top, width: LEAF.width, height: LEAF.height }} />
        {/* the cornice cap over the head casing */}
        <span className="absolute top-[-9px] left-[-7px] h-[11px] w-[509px] rounded-t-[2px] bg-linear-to-b from-[#fffdf9] to-[#e4dccf] shadow-[0_2px_3px_rgba(40,32,24,0.22),inset_0_-1px_0_rgba(0,0,0,0.06)]" />
      </div>

      {/* the foot of the doorway: plinth blocks at the bottom of the frame, an oak threshold, and the floor's soft shadow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute top-[676px] left-[-24px] h-[16px] w-[543px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(40,32,24,0.32),rgba(40,32,24,0))] blur-[2px]" />
        {["left-[-3px]", "right-[-3px]"].map((at) => (
          <span key={at} className={`absolute bottom-0 ${at} h-[62px] w-[55.5px] bg-linear-to-b from-[#ece5d9] to-[#d9cfbf] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_-1px_0_rgba(0,0,0,0.08),1px_2px_3px_rgba(0,0,0,0.15)]`} />
        ))}
        <span className="absolute top-[674px] h-[7px] rounded-[1px] bg-linear-to-b from-[#c79a68] to-[#8e6439] shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,225,180,0.6)]" style={{ left: LEAF.left - 2, width: LEAF.width + 4 }} />
      </div>

      {children}

      {/* the door: swings out toward us about its hinge (a nearly flat perspective, so it opens to a gap) */}
      <div className="pointer-events-none absolute perspective-[3000px] perspective-origin-left" style={{ left: LEAF.left, top: LEAF.top, width: LEAF.width, height: LEAF.height }}>
        <div data-anim="leaf" className="relative size-full origin-left transform-3d">
          <div className="absolute inset-0" style={PAINT} />

          {/* the glass: lit warm from the room, "Meeting Room" in gold leaf on it */}
          <div className="absolute top-[40px] left-[40px] h-[262px] w-[316px] rounded-[2px] shadow-[inset_3px_3px_0_rgba(0,0,0,0.4),inset_-2px_-2px_0_rgba(255,240,215,0.12)]">
            <div className="absolute inset-[10px] overflow-hidden rounded-[1px] bg-[radial-gradient(90%_80%_at_60%_40%,#fbe3bd_0%,#e8c592_40%,#a98a66_100%)]">
              {/* frosted: fine texture and a soft sheen */}
              <span className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.07)_0_2px,transparent_2px_4px)]" />
              <span className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0)_25%,rgba(255,255,255,0.3)_38%,rgba(255,255,255,0)_50%)]" />
              {/* the gold-leaf lettering */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="h-[1.5px] w-[120px] bg-linear-to-r from-transparent via-[#a87726] to-transparent" />
                <span className="mt-[14px] bg-[linear-gradient(180deg,#f6dc94,#b8862e_55%,#f1d081)] bg-clip-text font-caveat text-[44px] leading-[0.9] font-bold text-transparent [-webkit-text-stroke:0.6px_rgba(120,80,20,0.6)]">
                  Meeting Room
                </span>
                <span className="mt-[10px] font-instrument text-[12px] leading-none font-bold tracking-[0.5em] text-[#8a5f1e] uppercase">CTM · 01</span>
                <span className="mt-[14px] h-[1.5px] w-[120px] bg-linear-to-r from-transparent via-[#a87726] to-transparent" />
              </div>
            </div>
            {/* the glazing bead round it */}
            <span className="absolute inset-[6px] rounded-[1px] shadow-[inset_0_0_0_4px_#27403a]" />
          </div>

          {/* the two raised panels below */}
          <Panel left={40} top={330} width={150} height={240} />
          <Panel left={206} top={330} width={150} height={240} />

          {/* brass hinges */}
          {[70, 300, 520].map((top) => (
            <span key={top} className={`absolute left-[-2px] h-[44px] w-[11px] rounded-[2px] ${BRASS} shadow-[1px_1px_2px_rgba(0,0,0,0.45)]`} style={{ top }} />
          ))}
          {/* the lever handle: a brass rose and lever, the hanger over it (the lever runs through its hole, in front) */}
          <span className={`absolute top-[318px] left-[334px] size-[32px] rounded-full ${BRASS} shadow-[0_3px_5px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,240,200,0.5)]`} />
          <DoorHanger booked={booked} />
          <span className={`absolute top-[328px] left-[278px] h-[12px] w-[76px] rounded-full ${BRASS} shadow-[0_4px_5px_-1px_rgba(0,0,0,0.55)]`} />
          {/* the kick plate: brushed brass, inset from the door's edges, on four screws */}
          <span className="absolute right-[18px] bottom-[16px] left-[18px] h-[30px] rounded-[1.5px] bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.07)_0_1px,transparent_1px_3px),linear-gradient(180deg,#e2c37f,#b88f45_55%,#9c7633)] shadow-[0_1px_1.5px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,240,200,0.6)]">
            {["top-[5px] left-[6px]", "top-[5px] right-[6px]", "bottom-[5px] left-[6px]", "bottom-[5px] right-[6px]"].map((at) => (
              <span key={at} className={`absolute ${at} size-[4px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#fbe7b5,#7a5a22)]`} />
            ))}
          </span>
          {/* the gap under the door: a dark line where it clears the floor */}
          <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#141c19]" />

          {/* turning away from the light, the door darkens a little */}
          <span data-anim="leaf-shade" className="absolute inset-0 bg-black opacity-0" />
          {/* its edge, seen as it swings out */}
          <span aria-hidden="true" className="absolute top-0 left-full h-full w-[14px] origin-left rotate-y-90 bg-linear-to-r from-[#1e322b] to-[#2e4a40]" />
        </div>
      </div>
    </div>
  );
}
