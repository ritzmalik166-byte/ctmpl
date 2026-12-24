"use client";

import Image from "next/image";
import { floorByNumber, LIFT } from "../constants/whatWeMake.constants";
import { useLiftRide } from "../animations/WhatWeMake.Lift";
import { FloorScene } from "./WhatWeMake.Floors";
import landing from "@/public/images/website/home/what-we-make/lift/landing.webp";

/**
 * The landing picture (public/latest_lift.jpg, its white cut away and trimmed:
 * landing.webp), 1008 × 1182 px. Everything on it is placed in these units.
 */
const W = 1008;
const H = 1182;
/** The door opening in the picture: the doors slide here and the car is behind it. */
const OPENING = { x: 269, y: 226, width: 469, height: 854 };
/** The black display over the doors (its printed "▲ 1 ▼" is covered) and the call buttons on the right wall. */
const DISPLAY = { x: 373, y: 91, width: 258, height: 57, cy: 120, up: 420, floor: 504, down: 592 };
const CALL = { x: 881, up: 549, down: 609, r: 21 };

/** % of the picture. */
const pctX = (px: number) => `${(px / W) * 100}%`;
const pctY = (px: number) => `${(px / H) * 100}%`;
/** cqw of the picture (1cqw = 1% of its width). */
const cqw = (px: number) => `${(px / W) * 100}cqw`;

/**
 * The car seen through the opening: the floor scenes were drawn for a car of
 * LIFT.car (433 × 580) in a 564-wide lift (their sizes are in cqw of it), so
 * they sit in a box of that lift's shape, scaled up to stand the full height
 * of the opening under a slim ceiling strip (centred; the opening is narrower
 * than the scene, so a little of each side wall falls behind the frame). Each
 * scene keeps its own proportions, just bigger.
 */
const CEILING = 60;
const SCALE = (OPENING.height - CEILING) / LIFT.car.height;
const ceiling = CEILING;
const sceneLeft = (OPENING.width - LIFT.car.width * SCALE) / 2;
const virtualLift = {
  left: (sceneLeft - LIFT.car.x * SCALE) / OPENING.width,
  top: (ceiling - LIFT.car.y * SCALE) / OPENING.height,
  width: (LIFT.width * SCALE) / OPENING.width,
  height: (LIFT.height * SCALE) / OPENING.height,
};
const pct = (n: number) => `${n * 100}%`;

/** One landing door: its half of the picture's own doors, so closed they're the photo, and they slide into the walls. */
function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  const half = OPENING.width / 2;
  return (
    <div data-lift={`door-${side}`} className={`absolute inset-y-0 w-1/2 overflow-hidden ${left ? "left-0" : "right-0"}`}>
      <Image
        src={landing}
        alt="Office lift landing to our service floors" title="Office lift landing to our service floors" aria-hidden="true"
        sizes="(min-width: 1280px) 440px, 60vw"
        className="pointer-events-none absolute max-w-none select-none"
        style={{
          width: `${(W / half) * 100}%`,
          height: `${(H / OPENING.height) * 100}%`,
          left: `${(-(OPENING.x + (left ? 0 : half)) / half) * 100}%`,
          top: `${(-OPENING.y / OPENING.height) * 100}%`,
        }}
        draggable={false}
      />
      {/* the meeting edge, catching a little light as it moves */}
      <span className={`absolute inset-y-0 w-[1.5%] ${left ? "right-0 bg-linear-to-l" : "left-0 bg-linear-to-r"} from-black/25 to-transparent`} />
    </div>
  );
}

/** The car's ceiling: dark panels with warm downlights, shading the top of the scene under it. */
function CarCeiling() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: pct(ceiling / OPENING.height) }}>
      <div className="absolute inset-0 bg-linear-to-b from-[#1c1916] via-[#2f2924] to-[#4a4038]" />
      {[22, 50, 78].map((x) => (
        <span key={x} className="absolute top-[28%] h-[26%] w-[14%] -translate-x-1/2 rounded-[50%] bg-[#fff1d2] shadow-[0_0_2cqw_0.8cqw_rgba(255,226,170,0.55)]" style={{ left: `${x}%` }} />
      ))}
      {/* the handrail line where the ceiling meets the back wall */}
      <span className="absolute inset-x-0 bottom-0 h-[10%] bg-linear-to-b from-[#b9a78f] to-[#6d5f50]" />
    </div>
  );
}

type LiftProps = {
  /** Floor the visitor picked; the lift rides there. */
  target: number;
  initialFloor: number;
  /** Floor whose scene is inside the car (swapped while the doors are shut). */
  sceneFloor: number;
  onSceneChange: (floor: number) => void;
  onArrive: (floor: number) => void;
  /** The doors start to open on the floor. */
  onDoorsOpen?: (floor: number) => void;
  /** A call button on the right wall was pressed: up or down a floor. */
  onCall?: (dir: "up" | "down") => void;
  /** Whether there's a floor above / below the one picked (the button is off otherwise). */
  canGoUp?: boolean;
  canGoDown?: boolean;
};

/** An arrow on the display: dim gold, lit while the lift travels its way (the root's data-dir). */
function Arrow({ dir }: { dir: "up" | "down" }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -translate-1/2 leading-none text-[#6b5631] transition-[color,text-shadow] duration-200 ${
        dir === "up"
          ? "group-data-[dir=up]/lift:text-[#ffd889] group-data-[dir=up]/lift:[text-shadow:0_0_1cqw_rgba(255,206,110,0.9)]"
          : "group-data-[dir=down]/lift:text-[#ffd889] group-data-[dir=down]/lift:[text-shadow:0_0_1cqw_rgba(255,206,110,0.9)]"
      }`}
      style={{ left: pctX(DISPLAY[dir]), top: pctY(DISPLAY.cy), fontSize: cqw(30) }}
    >
      {dir === "up" ? "▲" : "▼"}
    </span>
  );
}

/** A call button over the picture's own: a ring that glows gold while the lift travels its way. */
function CallButton({ dir, onCall, enabled }: { dir: "up" | "down"; onCall?: (dir: "up" | "down") => void; enabled: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onCall?.(dir)}
      disabled={!enabled}
      aria-label={dir === "up" ? "Take the lift up a floor" : "Take the lift down a floor"}
      className={`absolute -translate-1/2 cursor-pointer rounded-full transition-[box-shadow,background-color] duration-200 outline-none hover:bg-[#ffd889]/15 hover:shadow-[0_0_0_0.25cqw_rgba(255,216,137,0.7)] focus-visible:shadow-[0_0_0_0.35cqw_#ffd889] active:bg-[#ffd889]/30 disabled:cursor-default disabled:hover:bg-transparent disabled:hover:shadow-none ${
        dir === "up"
          ? "group-data-[dir=up]/lift:bg-[#ffd889]/25 group-data-[dir=up]/lift:shadow-[0_0_1.4cqw_0.3cqw_rgba(255,206,110,0.9)]"
          : "group-data-[dir=down]/lift:bg-[#ffd889]/25 group-data-[dir=down]/lift:shadow-[0_0_1.4cqw_0.3cqw_rgba(255,206,110,0.9)]"
      }`}
      style={{ left: pctX(CALL.x), top: pctY(CALL[dir]), width: pctX(CALL.r * 2), aspectRatio: "1" }}
    />
  );
}

/**
 * The lift, as the landing in public/latest_lift.jpg: its doors (cut from the
 * photo) slide open on the floor's studio inside the car; the display over them
 * shows the floor in gold between its arrows, lit the way it travels; and the
 * up and down call buttons on the right wall ride it a floor up or down, just
 * as the directory does. It fills its parent's width (440px wide on desktop);
 * below xl its parent is a size container and it's as big as fits in it. It
 * scales as one piece.
 */
export function Lift({ target, initialFloor, sceneFloor, onSceneChange, onArrive, onDoorsOpen, onCall, canGoUp = true, canGoDown = true }: LiftProps) {
  const ref = useLiftRide(target, initialFloor, { onSceneChange, onArrive, onDoorsOpen });

  return (
    <div
      ref={ref}
      className="group/lift @container relative aspect-[1008/1182] w-full shrink-0 max-xl:w-[min(100cqw,calc(100cqh*1008/1182))]"
      aria-live="polite"
    >
      <div data-lift="cabin" className="absolute inset-0">
        {/* the landing: wall, frame, display, call plate, plants and floor */}
        <Image src={landing} alt="Office lift landing to our service floors" title="Office lift landing to our service floors" aria-hidden="true" fill sizes="(min-width: 1280px) 440px, 60vw" className="pointer-events-none select-none" draggable={false} priority={false} />

        {/* the opening: the car (its ceiling, the floor's studio) behind the doors */}
        <div
          className="absolute overflow-hidden bg-[#2f2924]"
          style={{ left: pctX(OPENING.x), top: pctY(OPENING.y), width: pctX(OPENING.width), height: pctY(OPENING.height) }}
        >
          <div
            className="@container absolute"
            style={{ left: pct(virtualLift.left), top: pct(virtualLift.top), width: pct(virtualLift.width), height: pct(virtualLift.height) }}
          >
            <div
              className="absolute overflow-hidden"
              style={{
                left: pct(LIFT.car.x / LIFT.width),
                top: pct(LIFT.car.y / LIFT.height),
                width: pct(LIFT.car.width / LIFT.width),
                height: pct(LIFT.car.height / LIFT.height),
              }}
            >
              <div key={sceneFloor} data-lift="scene" className="absolute inset-0 overflow-hidden">
                <FloorScene floor={sceneFloor} />
              </div>
            </div>
          </div>
          <CarCeiling />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bg-linear-to-b from-black/30 to-transparent" style={{ top: pct(ceiling / OPENING.height), height: "6%" }} />
          <Door side="left" />
          <Door side="right" />
        </div>

        {/* the display: covers the photo's printed "▲ 1 ▼", then the floor between its arrows */}
        <span
          aria-hidden="true"
          className="absolute rounded-[0.4cqw] bg-[#14110e]"
          style={{ left: pctX(DISPLAY.x), top: pctY(DISPLAY.y), width: pctX(DISPLAY.width), height: pctY(DISPLAY.height) }}
        />
        <Arrow dir="up" />
        <span
          data-lift="label"
          className="absolute -translate-1/2 font-inter leading-none font-bold text-[#ffd889] tabular-nums [text-shadow:0_0_1.2cqw_rgba(255,206,110,0.75)]"
          style={{ left: pctX(DISPLAY.floor), top: pctY(DISPLAY.cy + 1), fontSize: cqw(46) }}
        >
          {initialFloor}
        </span>
        <Arrow dir="down" />

        {/* the call buttons on the right wall */}
        <CallButton dir="up" onCall={onCall} enabled={canGoUp} />
        <CallButton dir="down" onCall={onCall} enabled={canGoDown} />
      </div>
      <span className="sr-only">
        Lift at floor {sceneFloor}: {floorByNumber(sceneFloor).name}
      </span>
    </div>
  );
}
