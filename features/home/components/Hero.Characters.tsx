"use client";

import type { CSSProperties, ReactNode } from "react";
import { useReception } from "../animations/Hero.Characters";
import { Layer, type Placement } from "./Puppet";
import woman from "@/public/images/website/home/hero/front-desk/woman.png";
import womanSmall from "@/public/images/website/home/hero/front-desk/woman-mouth-small.png";
import womanMid from "@/public/images/website/home/hero/front-desk/woman-mouth-mid.png";
import womanWide from "@/public/images/website/home/hero/front-desk/woman-mouth-wide.png";
import womanRound from "@/public/images/website/home/hero/front-desk/woman-mouth-round.png";
import womanShut from "@/public/images/website/home/hero/front-desk/woman-eyes-closed.png";
import desk from "@/public/images/website/home/hero/front-desk/desk.png";
import clerkHead from "@/public/images/website/home/hero/front-desk/clerk-head.png";
import mouthSmall from "@/public/images/website/home/hero/front-desk/clerk-mouth-small.png";
import mouthMid from "@/public/images/website/home/hero/front-desk/clerk-mouth-mid.png";
import mouthWide from "@/public/images/website/home/hero/front-desk/clerk-mouth-wide.png";
import mouthRound from "@/public/images/website/home/hero/front-desk/clerk-mouth-round.png";
import clerkShut from "@/public/images/website/home/hero/front-desk/clerk-eyes-closed.png";
import man from "@/public/images/website/home/hero/front-desk/man.png";
import manShut from "@/public/images/website/home/hero/front-desk/man-eyes-closed.png";

/**
 * The reception: a woman holding her book, the receptionist on the phone
 * behind the desk, and a man standing by it. Each is its own picture
 * (public/left_side_girl.png, hero/Professional Reception Desk Scene.png, right_side_man.png, cropped)
 * placed in a 1224 × 816 frame; over each lie same-size layers painted from
 * it (closed eyes, open-mouth shapes) that the animation shows in turn. The
 * receptionist's head is cut out of her picture (soft edge at the neck) so it
 * can move while the desk stays put. Pivots are % of each picture. The desk's
 * front panel carries the welcome sign (live text, sized to the desk).
 */

const SIZES = {
  woman: "(min-width: 768px) 13vw, 21vw",
  desk: "(min-width: 768px) 32vw, 52vw",
  man: "(min-width: 768px) 16vw, 26vw",
};
/** What's written on the desk's front. */
const RECEPTION_SIGN = ["Welcome to", "Creative Thinks Media"] as const;

/** One figure: a box at % of the reception, the aspect of its picture. */
function Figure({ part, style, origin, children }: { part?: string; style: CSSProperties; origin?: string; children: ReactNode }) {
  return (
    <div data-part={part} className="absolute" style={{ ...style, transformOrigin: origin }}>
      {children}
    </div>
  );
}

export function HeroReception({ style }: { style: Placement }) {
  const ref = useReception();
  return (
    <div ref={ref} className="@container absolute aspect-[612/408]" style={style}>
      {/* behind the desk, on the phone; her head moves on its own */}
      <Figure part="desk" style={{ left: "28.55%", top: "27.62%", width: "45.07%", aspectRatio: "1029/1009" }} origin="50% 66%">
        <Layer src={desk} sizes={SIZES.desk} />
        <div data-part="clerk" className="absolute inset-0 origin-[52.7%_23.5%]">
          <Layer src={clerkHead} sizes={SIZES.desk} />
          {/* her mouth shapes as she talks (her own, a closed smile, is the one at rest) */}
          <Layer src={mouthSmall} sizes={SIZES.desk} part="mouth-small" hidden />
          <Layer src={mouthMid} sizes={SIZES.desk} part="mouth-mid" hidden />
          <Layer src={mouthWide} sizes={SIZES.desk} part="mouth-wide" hidden />
          <Layer src={mouthRound} sizes={SIZES.desk} part="mouth-round" hidden />
          <Layer src={clerkShut} sizes={SIZES.desk} part="clerk-eyes" hidden />
        </div>
        {/* the welcome sign on the desk's terracotta panel */}
        <p className="absolute top-[61.8%] left-[15.6%] flex h-[19.2%] w-[69.1%] flex-col items-center justify-center text-center leading-none text-[#fbf3e6] [text-shadow:0_1px_0_rgba(90,35,15,0.45)]">
          <span className="font-caveat text-[2.07cqw] font-bold">{RECEPTION_SIGN[0]}</span>
          <span className="mt-[0.36cqw] font-instrument text-[1.575cqw] font-bold tracking-[0.02em] uppercase">{RECEPTION_SIGN[1]}</span>
        </p>
      </Figure>
      {/* in front of the desk's left end, reading */}
      <Figure part="woman" style={{ left: "14.64%", top: "10.44%", width: "19.89%", aspectRatio: "514/1532" }} origin="50% 99.5%">
        <Layer src={woman} sizes={SIZES.woman} />
        {/* her mouth shapes as she talks (her own, a closed smile, is the one at rest) */}
        <Layer src={womanSmall} sizes={SIZES.woman} part="woman-mouth-small" hidden />
        <Layer src={womanMid} sizes={SIZES.woman} part="woman-mouth-mid" hidden />
        <Layer src={womanWide} sizes={SIZES.woman} part="woman-mouth-wide" hidden />
        <Layer src={womanRound} sizes={SIZES.woman} part="woman-mouth-round" hidden />
        <Layer src={womanShut} sizes={SIZES.woman} part="woman-eyes" hidden />
      </Figure>
      {/* in front of the desk's right end, hand on his hip */}
      <Figure part="man" style={{ left: "64.37%", top: "1.72%", width: "24.68%", aspectRatio: "585/1536" }} origin="50% 99.3%">
        <Layer src={man} sizes={SIZES.man} />
        <Layer src={manShut} sizes={SIZES.man} part="man-eyes" hidden />
      </Figure>
    </div>
  );
}
