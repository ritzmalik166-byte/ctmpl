import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import doorLeaf from "@/public/images/website/home/start-conversation/door-leaf.webp";
import doorPlant from "@/public/images/website/home/start-conversation/door-plant.png";
import doorLever from "@/public/images/website/home/start-conversation/door-lever.png";
import { MeetingRoomInside } from "./StartConversation.MeetingRoomInside";

/** The doorway (where the door sits) inside the door's 495 × 674 box, and the leaf's size. */
const LEAF = { left: 62, top: 49.5, width: 371, height: 625.5 };

/** Where the door hanger and the lever sit on the door (leaf px), matching where they are in the door picture. */
const HANGER = { left: 231.5, top: 337, width: 98.5, height: 194 };
const LEVER = { left: 263, top: 338.9, width: 90.9, height: 35.5 };

/** The little paper curl in the hanger's bottom corner. */
function Curl({ fill }: { fill: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 32" className="absolute right-0 bottom-0 h-[32px] w-[28px]">
      <path d="M28 0 C 22 8, 12 6, 8 14 C 5 20, 9 26, 0 32 L 18 32 Q 28 32 28 22 Z" fill={fill} />
      <path d="M28 0 C 22 8, 12 6, 8 14 C 6 18, 7 22, 5 26" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
    </svg>
  );
}

/**
 * The door hanger on the lever, drawn over the one in the door picture: one side
 * "Come in", the other "Booked". It turns over (`booked`) once a request has gone
 * in, and sways a little on the handle.
 */
function DoorHanger({ booked }: { booked: boolean }) {
  const face = "absolute inset-0 flex flex-col items-center overflow-hidden rounded-[10px] text-center backface-hidden shadow-[0_6px_10px_-5px_rgba(20,35,20,0.45)]";
  const lines = (main: string, mainColor: string, ctm: string, room: string, rule: string) => (
    <>
      <span className="mt-[73px] font-inter text-[14px] leading-none font-medium tracking-[0.06em]" style={{ color: ctm }}>CTM</span>
      <span className="mt-[6px] font-inter text-[7.5px] leading-none font-medium tracking-[0.04em] uppercase" style={{ color: room }}>Meeting room</span>
      <span className="mt-[6px] h-px w-[41px]" style={{ background: rule }} />
      <span className="mt-[6px] font-inter text-[14.5px] leading-none font-medium tracking-[0.02em] uppercase" style={{ color: mainColor }}>{main}</span>
    </>
  );
  return (
    <div className="absolute perspective-[700px]" style={HANGER}>
      <div style={{ "--swing": "1.6deg", "--sway": "4.8s" } as CSSProperties} className="size-full origin-[46px_24.5px] animate-[sign-sway_var(--sway)_ease-in-out_infinite] motion-reduce:animate-none">
        <div className="relative size-full transform-3d transition-transform duration-700 ease-[cubic-bezier(.4,1.3,.5,1)]" style={{ transform: `rotateY(${booked ? 180 : 0}deg)` }}>
          <div className={`${face} bg-linear-to-b from-[#fbe4c6] to-[#f3d9b5] [mask-image:radial-gradient(circle_11.5px_at_46px_24.5px,transparent_99%,black_100%)]`}>
            {lines("Come in", "#c8602e", "#6b8f62", "#55565a", "#3a3a3a")}
            <Curl fill="#cf6831" />
          </div>
          <div className={`${face} rotate-y-180 bg-linear-to-b from-[#cf6831] to-[#b9562a] [mask-image:radial-gradient(circle_11.5px_at_52.5px_24.5px,transparent_99%,black_100%)]`}>
            {lines("Booked", "#fbe4c6", "#fbe4c6", "#f7d6b3", "#fbe4c6")}
            <Curl fill="#738e65" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The meeting room door (495 × 674 at 161, 390 of the section), on the
 * section's own wall, the potted plant from the picture standing beside it. The door: a painted architrave round
 * the sage-green "Think outside the box" door (a picture, door-leaf.webp), with a
 * door hanger drawn over the one in the picture ("Come in", turning over to
 * "Booked") and the picture's brass lever cut out in front of it. It's cut into layers so it
 * can open: the warm room behind, the frame, whatever comes out of the room
 * (`children`, the reaching hand) and, in front, the door, hinged on its left
 * (`data-anim="leaf"`), which swings out toward us so a hand from the room
 * appears through the gap by the handle.
 *
 * Drawn at full size (the door's own px) and scaled as one piece with its
 * hand: xl 1:1 at its place; lg 78%, the board drawn at 78% too (see MeetingRoom). Not shown below lg
 * (there the form is simply filled in and torn off).
 */
export function MeetingRoomDoor({ children, booked = false }: { children?: ReactNode; booked?: boolean }) {
  return (
    <div data-sr="slide-left" className="absolute top-0 left-0 z-10 hidden h-[674px] w-[495px] origin-top-left scale-78 lg:block xl:top-[390px] xl:left-[161px] xl:scale-100">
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
          {/* the door itself: the painted door from the picture (the hanger and lever are drawn over it so they can move) */}
          <Image src={doorLeaf} alt="Meeting room door, start a conversation" title="Meeting room door, start a conversation" aria-hidden="true" fill sizes="371px" className="object-cover" />
          <DoorHanger booked={booked} />
          {/* the brass lever, in front of the hanger (it runs through its hole) */}
          <Image src={doorLever} alt="Meeting room door handle" title="Meeting room door handle" aria-hidden="true" width={LEVER.width} height={LEVER.height} className="absolute max-w-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)]" style={{ left: LEVER.left, top: LEVER.top, width: LEVER.width, height: LEVER.height }} />

          {/* turning away from the light, the door darkens a little */}
          <span data-anim="leaf-shade" className="absolute inset-0 bg-black opacity-0" />
          {/* its edge, seen as it swings out */}
          <span aria-hidden="true" className="absolute top-0 left-full h-full w-[14px] origin-left rotate-y-90 bg-linear-to-r from-[#4f6646] to-[#738e65]" />
        </div>
      </div>

      {/* the potted plant from the door picture, standing on the floor in front of the frame's left side */}
      <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: -67.75, top: 403.5, width: 121.1, height: 291.3 }}>
        <span className="absolute bottom-[-4px] left-[22px] h-[10px] w-[78px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(40,32,24,0.35),rgba(40,32,24,0))]" />
        <Image src={doorPlant} alt="Plant beside the meeting room door" title="Plant beside the meeting room door" fill sizes="122px" className="object-contain" />
      </div>
    </div>
  );
}
