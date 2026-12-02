"use client";

import { floorByNumber, LIFT } from "../constants/whatWeMake.constants";
import { useLiftRide } from "../animations/WhatWeMake.Lift";
import { FloorScene } from "./WhatWeMake.Floors";

/** % of the lift (564 × 815 units). */
const pctX = (px: number) => `${(px / LIFT.width) * 100}%`;
const pctY = (px: number) => `${(px / LIFT.height) * 100}%`;
/** cqw of the lift (1cqw = 1% of its width). */
const cqw = (px: number) => `${(px / LIFT.width) * 100}cqw`;

/** The stainless architrave's width round the door opening, in lift units. */
const FRAME = 22;

/**
 * One landing door: brushed stainless steel. A fine vertical grain, the soft
 * fall-off of light across the panel, faint warm reflections of the lobby and
 * a shadowed seam where the two doors meet.
 */
function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div
      data-lift={`door-${side}`}
      className={`absolute inset-y-0 w-1/2 overflow-hidden ${left ? "left-0" : "right-0"}`}
      style={{
        background: [
          // grain
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, rgba(0,0,0,0.035) 1px 2px, transparent 2px 3px)",
          // reflections of the lobby: a soft warm band
          `linear-gradient(90deg, transparent 0%, rgba(255,236,205,0.18) ${left ? 18 : 70}%, transparent ${left ? 30 : 82}%)`,
          // light falling off from the top
          "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 30%, rgba(0,0,0,0.08) 100%)",
          // the steel
          `linear-gradient(90deg, ${left ? "#a9afb5, #d7dbdf 40%, #e9ecee 62%, #c3c8cd" : "#c3c8cd, #e9ecee 38%, #d7dbdf 60%, #a9afb5"})`,
        ].join(", "),
      }}
    >
      {/* the meeting edge: shadow in the gap, a highlight on the edge */}
      <span className={`absolute inset-y-0 w-[0.35cqw] bg-[#3e4348]/70 ${left ? "right-0" : "left-0"}`} />
      <span className={`absolute inset-y-0 w-[0.3cqw] bg-white/55 ${left ? "right-[0.35cqw]" : "left-[0.35cqw]"}`} />
      {/* the outer edge, in the frame's shadow */}
      <span className={`absolute inset-y-0 w-[2.5%] bg-linear-to-r ${left ? "left-0 from-black/20 to-transparent" : "right-0 from-transparent to-black/20"}`} />
    </div>
  );
}

/** The landing round the doors: textured-paint wall, stainless architrave, indicator, call buttons, sill and polished floor. */
function Landing() {
  const { car } = LIFT;
  const W = LIFT.width;
  const H = LIFT.height;
  const fx = car.x - FRAME;
  const fy = car.y - FRAME;
  const fw = car.width + FRAME * 2;
  const fh = car.height + FRAME;
  const sillY = car.y + car.height;
  const open = `M${car.x} ${car.y}h${car.width}v${car.height}h${-car.width}Z`;
  const wall = `M0 0h${W}v${sillY}H0Z ${open}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        {/* textured paint: a warm clay-beige, lightly mottled like a roller finish, with a fine grit */}
        <linearGradient id="lift-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3d2bc" />
          <stop offset="1" stopColor="#d6c2a7" />
        </linearGradient>
        <filter id="lift-paint" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.03" numOctaves="3" seed="3" result="mottle" />
          <feColorMatrix in="mottle" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 -1.4 0.82" result="m" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="8" result="grit" />
          <feColorMatrix in="grit" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 -2.4 1.25" result="g" />
          <feMerge>
            <feMergeNode in="m" />
            <feMergeNode in="g" />
          </feMerge>
        </filter>
        <linearGradient id="lift-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8d2c8" />
          <stop offset="1" stopColor="#c4bcaf" />
        </linearGradient>
        <radialGradient id="lift-light" cx="0.5" cy="0" r="0.75">
          <stop offset="0" stopColor="#fff3dc" stopOpacity="0.38" />
          <stop offset="1" stopColor="#fff8ea" stopOpacity="0" />
        </radialGradient>
        {/* brushed stainless for the frame: lit edge, darker inner bevel */}
        <linearGradient id="lift-steel-v" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#eef0f2" />
          <stop offset="0.45" stopColor="#c9ced3" />
          <stop offset="1" stopColor="#8f959b" />
        </linearGradient>
        <linearGradient id="lift-steel-v2" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#dfe2e5" />
          <stop offset="0.45" stopColor="#c2c7cc" />
          <stop offset="1" stopColor="#8f959b" />
        </linearGradient>
        <linearGradient id="lift-steel-h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f4f5" />
          <stop offset="0.5" stopColor="#cdd2d6" />
          <stop offset="1" stopColor="#8f959b" />
        </linearGradient>
        <linearGradient id="lift-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9ecee" />
          <stop offset="1" stopColor="#b3b9bf" />
        </linearGradient>
        <clipPath id="lift-wall-clip">
          <path d={wall} fillRule="evenodd" clipRule="evenodd" />
        </clipPath>
        <filter id="lift-soft" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#2b2620" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* the wall: textured paint round the door opening, washed by a ceiling light */}
      <path d={wall} fillRule="evenodd" fill="url(#lift-wall)" />
      <g clipPath="url(#lift-wall-clip)">
        <rect width={W} height={sillY} filter="url(#lift-paint)" opacity="0.32" />
      </g>
      <path d={wall} fillRule="evenodd" fill="url(#lift-light)" />

      {/* the polished floor, with the doors' reflection fading into it */}
      <rect x="0" y={sillY} width={W} height={H - sillY} fill="url(#lift-floor)" />
      <rect x={car.x} y={sillY + 14} width={car.width} height={H - sillY - 14} fill="#c9ced3" opacity="0.28" />
      <rect x="0" y={sillY} width={W} height="10" fill="#2b2620" opacity="0.12" />

      {/* the stainless architrave: two jambs and a head, standing proud of the wall */}
      <g filter="url(#lift-soft)">
        <rect x={fx} y={fy} width={FRAME} height={fh} fill="url(#lift-steel-v)" />
        <rect x={car.x + car.width} y={fy} width={FRAME} height={fh} fill="url(#lift-steel-v2)" />
        <rect x={fx} y={fy} width={fw} height={FRAME} fill="url(#lift-steel-h)" />
      </g>
      {/* the reveal: a dark recess just inside the frame */}
      <path d={`M${car.x} ${car.y}h${car.width}v4H${car.x + 4}v${car.height - 4}h-4Z`} fill="#1f2226" opacity="0.55" />
      <path d={`M${car.x + car.width} ${car.y}v${car.height}h-3V${car.y}Z`} fill="#1f2226" opacity="0.35" />
      {/* the sill: brushed stainless with a groove for the doors */}
      <rect x={fx} y={sillY} width={fw} height="14" fill="url(#lift-steel-h)" />
      <rect x={car.x} y={sillY + 5} width={car.width} height="2.2" fill="#5d6369" opacity="0.6" />

      {/* the indicator over the doors: a stainless plate with a black glass display */}
      <g filter="url(#lift-soft)">
        <rect x="192" y="58" width="180" height="70" rx="6" fill="url(#lift-plate)" />
      </g>
      <rect x="203" y="68" width="158" height="50" rx="4" fill="#0d0d0e" />
      <rect x="203" y="68" width="158" height="16" rx="4" fill="#fff" opacity="0.05" />

      {/* the call buttons, on a stainless plate beside the doors */}
      <g filter="url(#lift-soft)">
        <rect x={W - 36} y="404" width="26" height="78" rx="4" fill="url(#lift-plate)" />
      </g>
      {[428, 458].map((cy) => (
        <g key={cy}>
          <circle cx={W - 23} cy={cy} r="8.5" fill="#9aa1a7" />
          <circle cx={W - 23} cy={cy} r="7" fill="url(#lift-plate)" />
        </g>
      ))}
      <path d={`M${W - 26.5} 430.5l3.5-5 3.5 5Z`} fill="#6a7076" />
      <path d={`M${W - 26.5} 455.5l3.5 5 3.5-5Z`} fill="#6a7076" />
    </svg>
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
};

/** An arrow on the indicator: dim, lit red while the lift travels its way (the root's data-dir). */
function Arrow({ dir, x }: { dir: "up" | "down"; x: number }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -translate-1/2 leading-none text-[#3a1512] transition-[color,text-shadow] duration-200 ${
        dir === "up"
          ? "group-data-[dir=up]/lift:text-[#ff4a3a] group-data-[dir=up]/lift:[text-shadow:0_0_1cqw_rgba(255,70,50,0.85)]"
          : "group-data-[dir=down]/lift:text-[#ff4a3a] group-data-[dir=down]/lift:[text-shadow:0_0_1cqw_rgba(255,70,50,0.85)]"
      }`}
      style={{ left: pctX(x), top: pctY(93), fontSize: cqw(18) }}
    >
      {dir === "up" ? "▲" : "▼"}
    </span>
  );
}

/**
 * The lift, as a real lobby elevator: brushed stainless landing doors in a
 * stainless architrave on a wall of textured paint, a black-glass indicator over them (the
 * floor number in red LED, an up and a down arrow, lit the way it travels), a
 * call-button plate and a polished floor. When the doors open, the floor's studio
 * is inside. It fills its parent's width (368px wide on desktop); below xl its
 * parent is a size container and it's as big as fits in it. It scales as one piece.
 */
export function Lift({ target, initialFloor, sceneFloor, onSceneChange, onArrive, onDoorsOpen }: LiftProps) {
  const ref = useLiftRide(target, initialFloor, { onSceneChange, onArrive, onDoorsOpen });
  const { car } = LIFT;

  return (
    <div
      ref={ref}
      className="group/lift @container relative aspect-[428/619] w-full shrink-0 overflow-clip rounded-[0.8cqw] bg-[#dccab2] max-xl:w-[min(100cqw,calc(100cqh*428/619))]"
      aria-live="polite"
    >
      <div data-lift="cabin" className="absolute inset-0">
        {/* the car: the floor's studio (shaded under the car's ceiling) and the doors in front of it */}
        <div className="absolute overflow-hidden" style={{ left: pctX(car.x), top: pctY(car.y), width: pctX(car.width), height: pctY(car.height) }}>
          <div key={sceneFloor} data-lift="scene" className="absolute inset-0 overflow-hidden">
            <FloorScene floor={sceneFloor} />
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[10%] bg-linear-to-b from-black/25 to-transparent" />
          <Door side="left" />
          <Door side="right" />
        </div>

        <Landing />

        {/* the indicator: the floor in red LED between its arrows */}
        <Arrow dir="up" x={228} />
        <span
          data-lift="label"
          className="absolute -translate-1/2 font-inter leading-none font-bold text-[#ff4a3a] tabular-nums [text-shadow:0_0_1.2cqw_rgba(255,70,50,0.8)]"
          style={{ left: pctX(282), top: pctY(94), fontSize: cqw(32) }}
        >
          {initialFloor}
        </span>
        <Arrow dir="down" x={336} />
      </div>
      <span className="sr-only">
        Lift at floor {sceneFloor}: {floorByNumber(sceneFloor).name}
      </span>
    </div>
  );
}
