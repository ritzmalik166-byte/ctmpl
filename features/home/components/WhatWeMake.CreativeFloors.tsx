"use client";

import type { StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useContentDesk, useCreativeIdea, useRenderingDesk } from "../animations/WhatWeMake.CreativeFloors";
import { Layer } from "./Puppet";
// the three creatives the user added in what-we-make/ (2026-12-22), cut by scripts/home/lift-creatives.py into
// layers on the whole 880 x 1180 car: base (props lifted off), head, brows, shut lids, props and their rays
import rBase from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/base.webp";
import rHead from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/head.webp";
import rBrows from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/brows.webp";
import rLids from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/lids.webp";
import rWindow from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/prop-window.webp";
import rCube from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/prop-cube.webp";
import rRenders from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/prop-renders.webp";
import rBadge from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/prop-badge.webp";
import rRoom from "@/public/images/website/home/what-we-make/lift/3d-rendering-v2/prop-room.webp";
import cBase from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/base.webp";
import cHead from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/head.webp";
import cBrows from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/brows.webp";
import cLids from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/lids.webp";
import cBlog from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-blog.webp";
import cBlogRays from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/rays-blog.webp";
import cMegaphone from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-megaphone.webp";
import cMegaphoneRays from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/rays-megaphone.webp";
import cReactions from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-reactions.webp";
import cMail from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-mail.webp";
import cMailRays from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/rays-mail.webp";
import cVideo from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-video.webp";
import cVideoRays from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/rays-video.webp";
import cGrowth from "@/public/images/website/home/what-we-make/lift/content-marketing-v2/prop-growth.webp";
import aBase from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/base.webp";
import aHead from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/head.webp";
import aBrows from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/brows.webp";
import aLids from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/lids.webp";
import aHand from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/hand.webp";
import aBulb from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-bulb.webp";
import aBulbRays from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/rays-bulb.webp";
import aPen from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-pen.webp";
import aBrowser from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-browser.webp";
import aAi from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-ai.webp";
import aPs from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-ps.webp";
import aPlay from "@/public/images/website/home/what-we-make/lift/creative-agency-v2/prop-play.webp";

const SIZES = "330px";

/** Every layer of the three floors, for the lift's preloader. */
export const CREATIVE_FLOOR_ART: StaticImageData[] = [
  rBase, rHead, rBrows, rLids, rWindow, rCube, rRenders, rBadge, rRoom,
  cBase, cHead, cBrows, cLids, cBlog, cBlogRays, cMegaphone, cMegaphoneRays, cReactions, cMail, cMailRays, cVideo, cVideoRays, cGrowth,
  aBase, aHead, aBrows, aLids, aHand, aBulb, aBulbRays, aPen, aBrowser, aAi, aPs, aPlay,
];

/** A full-car layer that moves on its own: `part` for the animation, turning/bobbing about `origin` (% of the car). */
function Part({ part, src, alt, origin, style }: { part: string; src: StaticImageData; alt: string; origin: string; style?: CSSProperties }) {
  return (
    <div data-part={part} className="absolute inset-0" style={{ transformOrigin: origin, ...style }}>
      <Layer alt={alt} src={src} sizes={SIZES} />
    </div>
  );
}

/**
 * The studio behind a creative: a warm paper wall with soft seams, a skirting
 * board and the floor, a shadow pooled under the desk; `children` adds the
 * floor's own wall details (drawn in the 880 × 1180 car).
 */
function Studio({ id, wall, wallDeep, floor, children }: { id: string; wall: [string, string]; wallDeep: string; floor: [string, string]; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 880 1180" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`st-wall-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall[0]} />
          <stop offset="1" stopColor={wall[1]} />
        </linearGradient>
        <linearGradient id={`st-floor-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={floor[0]} />
          <stop offset="1" stopColor={floor[1]} />
        </linearGradient>
        <radialGradient id={`st-shadow-${id}`}>
          <stop offset="0" stopColor="#4a3622" stopOpacity="0.3" />
          <stop offset="1" stopColor="#4a3622" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="880" height="1010" fill={`url(#st-wall-${id})`} />
      {[110, 250, 390, 530, 670, 810].map((x) => (
        <rect key={x} x={x} y="0" width="2" height="1010" fill={wallDeep} opacity="0.6" />
      ))}
      {children}
      <rect y="996" width="880" height="16" fill={wallDeep} />
      <rect y="1010" width="880" height="170" fill={`url(#st-floor-${id})`} />
      <ellipse cx="450" cy="1150" rx="400" ry="34" fill={`url(#st-shadow-${id})`} />
    </svg>
  );
}

/** The figure (base) with its head (brows lift, lids shut for a blink); `over` is drawn over the head. */
function Figure({ alt, base, head, brows, lids, feet, neck, over, onBase }: {
  alt: string; base: StaticImageData; head: StaticImageData; brows: StaticImageData; lids: StaticImageData; feet: string; neck: string; over?: ReactNode; onBase?: ReactNode;
}) {
  return (
    <div data-part="figure" className="absolute inset-0" style={{ transformOrigin: feet }}>
      <Layer alt={alt} src={base} sizes={SIZES} />
      {onBase}
      <div data-part="head" className="absolute inset-0" style={{ transformOrigin: neck }}>
        <div data-part="nod" className="absolute inset-0" style={{ transformOrigin: neck }}>
          <Layer alt={alt} src={head} sizes={SIZES} />
          <div data-part="brows" className="absolute inset-0">
            <Layer alt={alt} src={brows} sizes={SIZES} />
          </div>
          <div data-part="lids" className="absolute inset-0 opacity-0">
            <Layer alt={alt} src={lids} sizes={SIZES} />
          </div>
        </div>
      </div>
      {over}
    </div>
  );
}

/**
 * 3D rendering: the visualiser at his desk, chin on his hand, admiring his
 * render. Round him float the modelling window (a wireframe armchair), the
 * paper cube with its orbit ring, the board of finished renders, the 3D badge
 * and a rendered room. Every few seconds a render pass sweeps down his monitor,
 * the cube turns, the cards pop in turn and he raises his brows and tilts his
 * head, pleased; he blinks and breathes all the while.
 */
export function RenderingDeskFloor() {
  const ref = useRenderingDesk();
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <Studio id="rendering" wall={["#ece3d2", "#e1d4bd"]} wallDeep="#d9cab0" floor={["#cdb896", "#bea984"]}>
        {/* a faint blueprint grid on the wall, the visualiser's trade */}
        <g opacity="0.22" stroke="#7d8fa0" strokeWidth="1">
          {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={40 + i * 72} y1="0" x2={40 + i * 72} y2="996" />)}
          {Array.from({ length: 14 }, (_, i) => <line key={`h${i}`} x1="0" y1={30 + i * 72} x2="880" y2={30 + i * 72} />)}
        </g>
      </Studio>
      <Part alt="3D visualiser at work in the 3D rendering studio" part="prop" src={rWindow} origin="26.01% 34.63%" />
      <Part alt="3D visualiser at work in the 3D rendering studio" part="cube" src={rCube} origin="54.61% 27.99%" />
      <Part alt="3D visualiser at work in the 3D rendering studio" part="prop" src={rRenders} origin="74.38% 37.56%" />
      <Part alt="3D visualiser at work in the 3D rendering studio" part="prop" src={rBadge} origin="82.76% 53.13%" />
      <Part alt="3D visualiser at work in the 3D rendering studio" part="prop" src={rRoom} origin="81.52% 65.43%" />
      <Figure
        alt="3D visualiser at work in the 3D rendering studio" base={rBase} head={rHead} brows={rBrows} lids={rLids} feet="46.76% 97.60%" neck="45.97% 53.76%"
        onBase={
          // a render pass sweeping down his monitor's screen
          <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ clipPath: "polygon(59.00% 55.37%, 76.86% 54.69%, 74.58% 64.60%, 57.69% 64.21%)" }}>
            <span
              data-part="render-sweep"
              className="absolute h-[3%] bg-linear-to-b from-transparent via-white/55 to-transparent opacity-0 mix-blend-screen"
              style={{ top: "53%", left: "57%", right: "22%" }}
            />
          </div>
        }
      />
    </div>
  );
}

/**
 * Content marketing: the content lead at her desk, chin on her hand, planning
 * the next piece. Round her float her channels: the blog, a video, the growth
 * chart, the megaphone, a post's reactions and the newsletter. Every few
 * seconds the megaphone calls out (its rays burst), the cards pop one by one,
 * and she lifts her brows and tilts her head with a smile; she blinks and
 * breathes all the while.
 */
export function ContentDeskFloor() {
  const ref = useContentDesk();
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <Studio id="content" wall={["#f1e4cf", "#e8d5b9"]} wallDeep="#dcc6a5" floor={["#d2b994", "#c2a882"]}>
        {/* pinned paper notes behind her: drafts on the wall */}
        <g opacity="0.5">
          <rect x="356" y="96" width="64" height="74" rx="4" fill="#f8efdc" transform="rotate(-6 388 133)" />
          <rect x="612" y="610" width="70" height="56" rx="4" fill="#f8efdc" transform="rotate(5 647 638)" />
          <circle cx="388" cy="102" r="5" fill="#c8714f" />
          <circle cx="647" cy="614" r="5" fill="#4f7fae" />
        </g>
      </Studio>
      <Part alt="Content lead planning in the content marketing studio" part="prop" src={cBlog} origin="27.64% 27.31%" />
      <Part alt="Content lead planning in the content marketing studio" part="rays" src={cBlogRays} origin="27.64% 27.31%" />
      <Part alt="Content lead planning in the content marketing studio" part="prop" src={cVideo} origin="22.89% 38.62%" />
      <Part alt="Content lead planning in the content marketing studio" part="rays" src={cVideoRays} origin="22.89% 38.62%" />
      <Part alt="Content lead planning in the content marketing studio" part="prop" src={cGrowth} origin="20.97% 48.27%" />
      <Part alt="Content lead planning in the content marketing studio" part="megaphone" src={cMegaphone} origin="69.45% 23.88%" />
      <Part alt="Content lead planning in the content marketing studio" part="megaphone-rays" src={cMegaphoneRays} origin="69.45% 23.88%" />
      <Part alt="Content lead planning in the content marketing studio" part="prop" src={cReactions} origin="77.65% 33.53%" />
      <Part alt="Content lead planning in the content marketing studio" part="prop" src={cMail} origin="77.80% 40.79%" />
      <Part alt="Content lead planning in the content marketing studio" part="rays" src={cMailRays} origin="77.80% 40.79%" />
      <Figure alt="Content lead planning in the content marketing studio" base={cBase} head={cHead} brows={cBrows} lids={cLids} feet="49.69% 97.85%" neck="54.06% 29.76%" />
    </div>
  );
}

/**
 * Creative agency: the creative lead in his bean bag, laptop on his knees,
 * pencil at his lips, thinking. Round him float the pen-tool card, a campaign
 * page, Ai and Ps and a video. Every few seconds the idea comes: the bulb over
 * him lights up (a warm glow, its rays burst), he raises his brows and tilts his
 * head, taps the pencil, and the cards pop round him; he blinks and breathes.
 */
export function CreativeIdeaFloor() {
  const ref = useCreativeIdea();
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <Studio id="creative" wall={["#efe3cd", "#e6d4b6"]} wallDeep="#dac5a2" floor={["#cfb690", "#bfa47d"]}>
        {/* a moodboard of colour swatches on the wall */}
        <g opacity="0.45">
          {["#e8b44c", "#c8714f", "#8fb59a", "#4f7fae"].map((fill, i) => (
            <rect key={fill} x={470 + i * 46} y="120" width="38" height="52" rx="4" fill={fill} />
          ))}
          <rect x="462" y="112" width="190" height="68" rx="6" fill="none" stroke="#b49a74" strokeWidth="3" />
        </g>
      </Studio>
      {/* the idea's warm light, behind the bulb */}
      <span
        data-part="bulb-glow"
        className="pointer-events-none absolute aspect-square w-[27%] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,236,150,0.95)_0%,rgba(255,214,90,0.45)_36%,rgba(255,214,90,0)_70%)] opacity-0"
        style={{ left: "34.14%", top: "32.56%" }}
      />
      <Part alt="Designer at work in the creative agency studio" part="bulb" src={aBulb} origin="34.14% 33.25%" />
      <Part alt="Designer at work in the creative agency studio" part="bulb-rays" src={aBulbRays} origin="34.14% 32.56%" />
      <Part alt="Designer at work in the creative agency studio" part="prop" src={aPen} origin="24.16% 48.18%" />
      <Part alt="Designer at work in the creative agency studio" part="prop" src={aBrowser} origin="74.54% 44.96%" />
      <Part alt="Designer at work in the creative agency studio" part="prop" src={aAi} origin="74.17% 60.35%" />
      <Part alt="Designer at work in the creative agency studio" part="prop" src={aPs} origin="81.69% 62.33%" />
      <Part alt="Designer at work in the creative agency studio" part="prop" src={aPlay} origin="77.19% 68.48%" />
      <Figure
        alt="Designer at work in the creative agency studio" base={aBase} head={aHead} brows={aBrows} lids={aLids} feet="51.26% 98.24%" neck="49.41% 57.82%"
        over={<Part alt="Designer at work in the creative agency studio" part="hand" src={aHand} origin="57.11% 59.89%" />}
      />
    </div>
  );
}
