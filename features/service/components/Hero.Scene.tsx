"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { heroContent } from "../constants/service.constants";
import { carY, FLOOR_H, FLOORS, needle, useHeroBuilding } from "../animations/Hero.Reveal";
import { Pin, Tape } from "@/features/about/components/Paper";
import ScaledStage from "@/features/about/components/ScaledStage";
import { floorHref, floorLabel, floors, type FloorSlug } from "@/features/service-floor/constants/floors";

/**
 * The services hero's picture: the CTM building cut from paper, one service
 * on each of its floors, with a lift running up its side. Drawn in
 * stage px (794 × 555) and shrunk to fit smaller screens. Every floor is a
 * link to its page; hovering one calls the lift there. The motion lives in
 * `useHeroBuilding`.
 */

/** Paper colours. */
const C = {
  navy: "#3f5b7f",
  ink: "#30435c",
  cream: "#fbf3e6",
  card: "#fffdf7",
  kraft: "#c9a27a",
  kraftDark: "#a9825b",
  mustard: "#e2b24a",
  sage: "#9db58f",
  red: "#c2603e",
  rose: "#e9a598",
  sky: "#dfe9ef",
};

const TOP = 90; // the top of the top floor
const LEFT = 230; // the building's left edge (and the shaft's)
const SHAFT = 54;
const WIDTH = 470;

/* ------------------------------------------------------------------ props */

const s = { stroke: C.ink, strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function PrintProp() {
  return (
    <>
      <rect x="6" y="31" width="44" height="8" rx="1.5" fill={C.kraft} {...s} />
      <rect x="9" y="27" width="40" height="5" rx="1" fill={C.cream} {...s} />
      <g data-fx="slide">
        <rect x="12" y="6" width="34" height="22" rx="1.5" fill={C.card} {...s} />
        <rect x="16" y="10" width="26" height="4" fill={C.ink} />
        <path d="M16 18h12M16 22h12M31 18h11M31 22h11" {...s} strokeWidth={1.2} />
      </g>
      <g data-fx="spin">
        <circle cx="72" cy="24" r="14" fill={C.navy} {...s} />
        <circle cx="72" cy="24" r="4.5" fill={C.cream} {...s} />
        <path d="M72 10v6M72 32v6" stroke={C.cream} strokeWidth={2} strokeLinecap="round" />
      </g>
    </>
  );
}

function RadioProp() {
  return (
    <>
      <path d="M30 14 L22 3" {...s} />
      <circle cx="22" cy="3" r="2" fill={C.red} />
      <rect x="12" y="14" width="52" height="27" rx="5" fill={C.red} {...s} />
      <circle cx="28" cy="28" r="8" fill={C.cream} {...s} />
      <path d="M24 25h8M23 28h10M24 31h8" {...s} strokeWidth={1} />
      <rect x="42" y="20" width="16" height="6" rx="1" fill={C.mustard} {...s} />
      <circle cx="50" cy="34" r="3" fill={C.ink} />
      <path data-fx="wave" d="M70 20 q4 7 0 14" fill="none" {...s} />
      <path data-fx="wave" d="M76 16 q6 11 0 22" fill="none" {...s} />
      <path data-fx="wave" d="M82 12 q8 15 0 30" fill="none" {...s} />
    </>
  );
}

function WebProp() {
  return (
    <>
      <rect x="8" y="5" width="80" height="35" rx="3" fill={C.card} {...s} />
      <path d="M8 13h80" {...s} />
      <circle cx="14" cy="9" r="1.6" fill={C.red} />
      <circle cx="19" cy="9" r="1.6" fill={C.mustard} />
      <circle cx="24" cy="9" r="1.6" fill={C.sage} />
      <path d="M20 21l-5 5 5 5M76 21l5 5-5 5" fill="none" stroke={C.red} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <rect data-fx="type" x="28" y="18" width="34" height="3" rx="1.5" fill={C.navy} />
      <rect data-fx="type" x="32" y="25" width="38" height="3" rx="1.5" fill={C.mustard} />
      <rect data-fx="type" x="28" y="32" width="24" height="3" rx="1.5" fill={C.sage} />
    </>
  );
}

function CelebrityProp() {
  return (
    <>
      <path data-fx="beam" d="M60 0 L40 40 H82 Z" fill={C.mustard} opacity={0.2} />
      <ellipse cx="60" cy="40" rx="30" ry="4" fill={C.kraft} {...s} />
      <path d="M60 38 V18" {...s} strokeWidth={2} />
      <path d="M54 38h12" {...s} strokeWidth={2} />
      <rect x="56" y="9" width="8" height="12" rx="4" fill={C.ink} {...s} />
      <path
        data-fx="star"
        d="M20 8 l3.5 7 7.7 1.1 -5.6 5.4 1.3 7.6 -6.9 -3.6 -6.9 3.6 1.3 -7.6 -5.6 -5.4 7.7 -1.1z"
        fill={C.mustard}
        {...s}
      />
    </>
  );
}

function DigitalProp() {
  return (
    <>
      <path d="M6 40h52" {...s} />
      <rect data-fx="bar" x="10" y="26" width="9" height="14" fill={C.sage} {...s} />
      <rect data-fx="bar" x="24" y="18" width="9" height="22" fill={C.mustard} {...s} />
      <rect data-fx="bar" x="38" y="8" width="9" height="32" fill={C.red} {...s} />
      <rect x="64" y="6" width="22" height="36" rx="4" fill={C.navy} {...s} />
      <rect x="67" y="11" width="16" height="24" rx="1.5" fill={C.cream} />
      <path
        data-fx="pop"
        d="M75 28 c-5-3.5-6.5-6-5-8.2 1.3-1.8 3.8-1.6 5 .4 1.2-2 3.7-2.2 5-.4 1.5 2.2 0 4.7-5 8.2z"
        fill={C.red}
      />
    </>
  );
}

function CreativeProp() {
  return (
    <>
      <circle data-fx="glow" cx="24" cy="18" r="16" fill={C.mustard} opacity={0.1} />
      <path d="M24 6a10 10 0 0 0-6 18v5h12v-5a10 10 0 0 0-6-18z" fill={C.cream} {...s} />
      <rect x="19" y="30" width="10" height="6" rx="1.5" fill={C.kraft} {...s} />
      <path d="M22 22l2-4 2 4" fill="none" {...s} strokeWidth={1.2} />
      <rect data-fx="fan" x="58" y="10" width="14" height="30" rx="2" fill={C.sage} {...s} />
      <rect data-fx="fan" x="58" y="10" width="14" height="30" rx="2" fill={C.mustard} {...s} />
      <rect data-fx="fan" x="58" y="10" width="14" height="30" rx="2" fill={C.red} {...s} />
    </>
  );
}

function ContentProp() {
  return (
    <>
      <rect x="10" y="4" width="40" height="37" rx="2" fill={C.card} {...s} />
      <rect data-fx="type" x="15" y="10" width="26" height="3.5" rx="1.5" fill={C.red} />
      <rect data-fx="type" x="15" y="18" width="30" height="3" rx="1.5" fill={C.navy} />
      <rect data-fx="type" x="15" y="25" width="24" height="3" rx="1.5" fill={C.navy} />
      <rect data-fx="type" x="15" y="32" width="28" height="3" rx="1.5" fill={C.sage} />
      <g data-fx="slide">
        <path d="M60 38 L82 10 L88 15 L66 42 L58 44 Z" fill={C.mustard} {...s} />
        <path d="M80 12.5 L86 17.5" {...s} />
      </g>
    </>
  );
}

function InfluencerProp() {
  return (
    <>
      <rect x="10" y="4" width="22" height="38" rx="4" fill={C.navy} {...s} />
      <rect x="13" y="9" width="16" height="26" rx="1.5" fill={C.cream} />
      <circle cx="21" cy="18" r="4" fill={C.kraft} {...s} strokeWidth={1.2} />
      <path d="M15 31c1-5 11-5 12 0" fill={C.rose} {...s} strokeWidth={1.2} />
      <path data-fx="wave" d="M48 30 c-4-2.8-5.2-4.8-4-6.6 1-1.4 3-1.3 4 .3 1-1.6 3-1.7 4-.3 1.2 1.8 0 3.8-4 6.6z" fill={C.red} />
      <path data-fx="wave" d="M64 20 c-5-3.5-6.5-6-5-8.2 1.3-1.8 3.8-1.6 5 .4 1.2-2 3.7-2.2 5-.4 1.5 2.2 0 4.7-5 8.2z" fill={C.rose} {...s} strokeWidth={1} />
      <path data-fx="wave" d="M82 12 c-4-2.8-5.2-4.8-4-6.6 1-1.4 3-1.3 4 .3 1-1.6 3-1.7 4-.3 1.2 1.8 0 3.8-4 6.6z" fill={C.red} />
      <rect x="62" y="28" width="26" height="12" rx="6" fill={C.card} {...s} />
      <path d="M69 34h12" {...s} strokeWidth={1.2} />
    </>
  );
}

function RenderProp() {
  return (
    <>
      <ellipse cx="34" cy="40" rx="24" ry="3.5" fill={C.kraft} opacity={0.6} />
      <g data-fx="spin">
        <path d="M34 6 L54 16 L34 26 L14 16 Z" fill={C.cream} {...s} />
        <path d="M14 16 L34 26 V40 L14 30 Z" fill={C.sage} {...s} />
        <path d="M54 16 L34 26 V40 L54 30 Z" fill={C.navy} {...s} />
      </g>
      <path d="M66 38 V14 M66 38 H90 M66 38 L82 26" {...s} />
      <circle cx="66" cy="14" r="2" fill={C.sage} />
      <circle cx="90" cy="38" r="2" fill={C.red} />
      <circle cx="82" cy="26" r="2" fill={C.mustard} />
    </>
  );
}

function AiProp() {
  return (
    <>
      <path d="M22 4v6M32 4v6M42 4v6M22 36v6M32 36v6M42 36v6M10 16h6M10 30h6M48 16h6M48 30h6" {...s} />
      <rect x="16" y="10" width="32" height="26" rx="4" fill={C.navy} {...s} />
      <text x="32" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.cream} fontFamily="var(--font-instrument)">
        AI
      </text>
      <path data-fx="blink" d="M74 6 l2.4 6.6 6.6 2.4 -6.6 2.4 -2.4 6.6 -2.4 -6.6 -6.6 -2.4 6.6 -2.4z" fill={C.mustard} {...s} strokeWidth={1.2} />
      <path data-fx="glow" d="M86 26 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z" fill={C.red} />
      <circle data-fx="blink" cx="66" cy="34" r="2.4" fill={C.sage} />
    </>
  );
}

const PROPS: Record<FloorSlug, () => ReactNode> = {
  "newspaper-ad-services": PrintProp,
  radio: RadioProp,
  "content-marketing": ContentProp,
  "web-designing-and-development": WebProp,
  "celebrity-endorsements": CelebrityProp,
  "digital-marketing": DigitalProp,
  "creative-agency": CreativeProp,
  "influencer-marketing-agency": InfluencerProp,
  "3d-rendering-services": RenderProp,
  "ai-services": AiProp,
};

/** Alternating paper for the rooms, top floor first. */
const ROOM_PAPER = ["#fbf3e6", "#f4e4cc"];

/* ------------------------------------------------------------------ scene */

function HeroScene() {
  const { caption, sceneAlt } = heroContent;
  const ref = useRef<HTMLDivElement>(null);
  const lift = useHeroBuilding(ref);
  const top = [...floors].reverse();

  return (
    <ScaledStage width={794} height={555}>
      <div ref={ref} role="group" aria-label={sceneAlt} className="absolute inset-0">
        {/* the sky card the building stands on */}
        <div aria-hidden="true" className="absolute top-8 left-[124px] h-[492px] w-[660px] rounded-[28px] bg-[#e8d9c2]" />
        <div aria-hidden="true" className="absolute top-6 left-[112px] h-[492px] w-[660px] overflow-clip rounded-[28px] border-10 border-white shadow-[0_14px_30px_0_rgba(61,41,20,0.18)]" style={{ background: C.sky }}>
          <span className="absolute top-10 right-16 size-16 rounded-full" style={{ background: "#f6d27a" }} />
          <svg data-cloud viewBox="0 0 120 44" className="absolute top-24 left-6 w-[120px]">
            <path d="M14 40h92a16 16 0 0 0-8-30 22 22 0 0 0-40-4 18 18 0 0 0-30 12 12 12 0 0 0-14 22z" fill="#fffdf7" opacity={0.9} />
          </svg>
          <svg data-cloud viewBox="0 0 120 44" className="absolute top-52 right-2 w-[96px]">
            <path d="M14 40h92a16 16 0 0 0-8-30 22 22 0 0 0-40-4 18 18 0 0 0-30 12 12 12 0 0 0-14 22z" fill="#fffdf7" opacity={0.85} />
          </svg>
          <svg data-bird viewBox="0 0 40 14" className="absolute top-36 left-36 w-8">
            <path d="M2 10q8-9 18 0q10-9 18 0" fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
          </svg>
          <svg data-bird viewBox="0 0 40 14" className="absolute top-44 left-24 w-5">
            <path d="M2 10q8-9 18 0q10-9 18 0" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" />
          </svg>
          {/* the street */}
          <div className="absolute inset-x-0 bottom-0 h-[16px]" style={{ background: C.kraftDark }} />
          <div className="absolute inset-x-0 bottom-[16px] h-[5px]" style={{ background: C.kraft }} />
        </div>
        <Tape width={96} rotate={-3} style={{ left: 600, top: 26, translate: "-50% -50%" }} />

        <div data-building className="absolute inset-0">
          {/* the roof: parapet, CTM sign, flag */}
          <div data-roof aria-hidden="true">
            <div className="absolute h-[16px] rounded-t-[4px]" style={{ left: LEFT - 8, top: TOP - 16, width: WIDTH + 16, background: C.navy }} />
            <div className="absolute flex h-[38px] items-center rounded-[4px] px-4 shadow-[0_4px_0_rgba(48,67,92,0.25)]" style={{ left: LEFT + 190, top: TOP - 58, background: C.card, border: `3px solid ${C.ink}` }}>
              <span className="font-instrument text-[22px] leading-none font-bold tracking-[0.12em]" style={{ color: C.red }}>
                CTM
              </span>
              <span className="ml-2 font-instrument text-[13px] leading-none font-bold" style={{ color: C.ink }}>
                building
              </span>
            </div>
            <span className="absolute h-[22px] w-[3px]" style={{ left: LEFT + 214, top: TOP - 20, background: C.ink }} />
            <span className="absolute h-[22px] w-[3px]" style={{ left: LEFT + 290, top: TOP - 20, background: C.ink }} />
            <span className="absolute w-[3px]" style={{ left: LEFT + WIDTH - 30, top: TOP - 82, height: 66, background: C.ink }} />
            <svg viewBox="0 0 40 24" className="absolute w-[40px]" style={{ left: LEFT + WIDTH - 27, top: TOP - 82 }}>
              <path data-flag d="M0 2 Q12 -2 22 4 T40 6 V20 Q28 16 18 20 T0 18 Z" fill={C.red} />
            </svg>
            {/* the lift's floor dial */}
            <svg viewBox="0 0 48 48" className="absolute size-[48px]" style={{ left: LEFT + 3, top: TOP - 64 }}>
              <path d="M5 30 A20 20 0 0 1 43 30" fill={C.card} stroke={C.ink} strokeWidth={2.4} />
              <path d="M4 31 H44" stroke={C.ink} strokeWidth={2.4} />
              <circle cx="24" cy="24" r="3" fill={C.red} />
              <path data-needle d="M24 24 V8" stroke={C.red} strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${needle(-1)} 24 24)`} />
            </svg>
          </div>

          {/* the lift shaft and car */}
          <div
            data-shaft
            aria-hidden="true"
            className="absolute overflow-clip"
            style={{ left: LEFT, top: TOP, width: SHAFT, height: FLOOR_H * (FLOORS + 1), background: "#e4d3b8", borderRight: `3px solid ${C.kraftDark}` }}
          >
            <span className="absolute inset-y-0 left-[14px] w-[2px]" style={{ background: C.kraftDark }} />
            <span className="absolute inset-y-0 right-[14px] w-[2px]" style={{ background: C.kraftDark }} />
            <div
              data-car
              className="absolute left-[5px] flex overflow-clip rounded-[3px] shadow-[0_3px_0_rgba(48,67,92,0.3)]"
              style={{ width: SHAFT - 13, height: FLOOR_H - 4, top: 2, transform: `translateY(${carY(-1)}px)`, background: "#f6d27a", border: `2.5px solid ${C.ink}` }}
            >
              <span data-door className="h-full w-1/2 origin-left" style={{ background: C.mustard, borderRight: `1px solid ${C.ink}` }} />
              <span data-door className="h-full w-1/2 origin-right" style={{ background: C.mustard, borderLeft: `1px solid ${C.ink}` }} />
            </div>
          </div>

          {/* the floors, the highest number at the top */}
          {top.map((floor, i) => {
            const index = floor.number - 1;
            const Prop = PROPS[floor.slug];
            return (
              <Link
                key={floor.slug}
                href={floorHref(floor.slug)}
                aria-label={floorLabel(floor.slug)}
                data-floor={index}
                onMouseEnter={() => lift.current.hold(index)}
                onFocus={() => lift.current.hold(index)}
                onMouseLeave={() => lift.current.release()}
                onBlur={() => lift.current.release()}
                className="group absolute flex items-center overflow-clip outline-offset-[-3px] transition-[translate,box-shadow] duration-300 hover:-translate-y-[3px] hover:shadow-[0_6px_0_rgba(48,67,92,0.18)] focus-visible:outline-3 focus-visible:outline-royal-blue"
                style={{
                  left: LEFT + SHAFT,
                  top: TOP + i * FLOOR_H,
                  width: WIDTH - SHAFT,
                  height: FLOOR_H,
                  background: ROOM_PAPER[i % 2],
                  borderBottom: `3px solid ${C.kraftDark}`,
                  borderRight: `6px solid ${C.navy}`,
                }}
              >
                <span data-light aria-hidden="true" className="absolute inset-0 opacity-0" style={{ background: "radial-gradient(circle at 70% 30%, #fff1c4 0%, #f7d98a 60%, #efc46a 100%)" }} />
                <span
                  aria-hidden="true"
                  className="relative ml-3 flex size-[28px] shrink-0 items-center justify-center rounded-full font-instrument text-[13px] font-bold transition-colors duration-300 group-hover:bg-[#c2603e]"
                  style={{ background: C.navy, color: C.cream }}
                >
                  {String(floor.number).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="relative ml-3 font-instrument text-[17px] leading-none font-bold whitespace-nowrap" style={{ color: C.ink }}>
                  {floor.name}
                </span>
                <svg data-prop viewBox="0 0 96 44" aria-hidden="true" className="relative mr-3 ml-auto shrink-0 overflow-visible"
                  style={{ height: FLOOR_H - 8, width: Math.round(((FLOOR_H - 8) * 92) / 42) }}>
                  <Prop />
                </svg>
              </Link>
            );
          })}

          {/* the ground floor: reception */}
          <div
            data-ground
            aria-hidden="true"
            className="absolute flex items-end"
            style={{ left: LEFT + SHAFT, top: TOP + FLOOR_H * FLOORS, width: WIDTH - SHAFT, height: FLOOR_H, background: "#efd9b8", borderRight: `6px solid ${C.navy}` }}
          >
            <span className="mb-[8px] ml-4 font-instrument text-[15px] leading-none font-bold" style={{ color: C.ink }}>
              Reception
            </span>
            <span className="absolute bottom-0 left-1/2 h-[30px] w-[38px] -translate-x-1/2 rounded-t-[6px]" style={{ background: C.navy, border: `3px solid ${C.ink}` }}>
              <span className="absolute inset-y-[4px] left-1/2 w-[2px] -translate-x-1/2" style={{ background: C.cream }} />
            </span>
            <svg viewBox="0 0 30 36" className="absolute right-8 bottom-0 w-[20px]">
              <path d="M15 22 C4 18 6 6 15 2 C24 6 26 18 15 22z" fill={C.sage} stroke={C.ink} strokeWidth={1.6} />
              <rect x="8" y="22" width="14" height="14" rx="2" fill={C.red} stroke={C.ink} strokeWidth={1.6} />
            </svg>
            <span className="absolute right-[76px] bottom-[12px] h-[16px] w-[50px] rounded-[3px]" style={{ background: "#cfe1ea", border: `2.5px solid ${C.ink}` }} />
          </div>
        </div>

        {/* the pinned tag naming the floor the lift is at */}
        <div data-tag aria-hidden="true" className="absolute top-[488px] left-[40px] rotate-[-2deg] rounded-[4px] bg-notepaper px-[18px] py-3 drop-shadow-note">
          <p data-tag-text className="font-instrument text-[21px] leading-normal font-bold whitespace-nowrap text-marker-navy">
            {caption}
          </p>
          <Pin color="red" style={{ left: "50%", top: -14, translate: "-50% 0" }} />
        </div>
      </div>
    </ScaledStage>
  );
}

export default HeroScene;
