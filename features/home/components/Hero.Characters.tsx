"use client";

import type { CSSProperties, ReactNode } from "react";
import { useReception } from "../animations/Hero.Characters";
import { Layer, type Placement } from "./Puppet";
import woman from "@/public/images/website/home/hero/reception-v2/woman.png";
import womanSmall from "@/public/images/website/home/hero/reception-v2/woman-mouth-small.png";
import womanMid from "@/public/images/website/home/hero/reception-v2/woman-mouth-mid.png";
import womanWide from "@/public/images/website/home/hero/reception-v2/woman-mouth-wide.png";
import womanRound from "@/public/images/website/home/hero/reception-v2/woman-mouth-round.png";
import womanShut from "@/public/images/website/home/hero/reception-v2/woman-eyes-closed.png";
import desk from "@/public/images/website/home/hero/reception-v2/desk.png";
import clerkHead from "@/public/images/website/home/hero/reception-v2/clerk-head.png";
import mouthSmall from "@/public/images/website/home/hero/reception-v2/clerk-mouth-small.png";
import mouthMid from "@/public/images/website/home/hero/reception-v2/clerk-mouth-mid.png";
import mouthWide from "@/public/images/website/home/hero/reception-v2/clerk-mouth-wide.png";
import mouthRound from "@/public/images/website/home/hero/reception-v2/clerk-mouth-round.png";
import clerkShut from "@/public/images/website/home/hero/reception-v2/clerk-eyes-closed.png";
import man from "@/public/images/website/home/hero/reception-v2/man.png";
import manShut from "@/public/images/website/home/hero/reception-v2/man-eyes-closed.png";

/**
 * The reception: a woman holding her book, the receptionist on the phone
 * behind the desk, and a man standing by it. Each is its own picture
 * (hero/01_Hero_Woman_with_Book.png, hero/02_Hero_Receptionist.png,
 * hero/4b1ca7eb2b5665440d88f5096144f283 copy.png, cropped to the figure, in
 * hero/reception-v2) placed in a 1224 × 816 frame; over each lie same-size
 * layers painted from it (closed eyes, open-mouth shapes) that the animation
 * shows in turn. The receptionist's head is cut out of her picture (soft edge
 * at the neck) so it can move while the desk stays put. Pivots are % of each
 * picture. The welcome sign is part of the desk's artwork.
 */

const SIZES = {
  woman: "(min-width: 768px) 15vw, 25vw",
  desk: "(min-width: 768px) 32vw, 52vw",
  man: "(min-width: 768px) 16vw, 26vw",
};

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
      <Figure part="desk" style={{ left: "28.55%", top: "32.02%", width: "45.07%", aspectRatio: "1290/1181" }} origin="50% 66%">
        <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={desk} sizes={SIZES.desk} />
        <div data-part="clerk" className="absolute inset-0 origin-[51.2%_21.3%]">
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={clerkHead} sizes={SIZES.desk} />
          {/* her mouth shapes as she talks (her own, a closed smile, is the one at rest) */}
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={mouthSmall} sizes={SIZES.desk} part="mouth-small" hidden />
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={mouthMid} sizes={SIZES.desk} part="mouth-mid" hidden />
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={mouthWide} sizes={SIZES.desk} part="mouth-wide" hidden />
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={mouthRound} sizes={SIZES.desk} part="mouth-round" hidden />
          <Layer alt="Receptionist on the phone at the Creative Thinks Media front desk" src={clerkShut} sizes={SIZES.desk} part="clerk-eyes" hidden />
        </div>
      </Figure>
      {/* in front of the desk's left end, reading */}
      <Figure part="woman" style={{ left: "12.73%", top: "10.44%", width: "23.71%", aspectRatio: "759/1898" }} origin="50% 99.5%">
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={woman} sizes={SIZES.woman} />
        {/* her mouth shapes as she talks (her own, a closed smile, is the one at rest) */}
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={womanSmall} sizes={SIZES.woman} part="woman-mouth-small" hidden />
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={womanMid} sizes={SIZES.woman} part="woman-mouth-mid" hidden />
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={womanWide} sizes={SIZES.woman} part="woman-mouth-wide" hidden />
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={womanRound} sizes={SIZES.woman} part="woman-mouth-round" hidden />
        <Layer alt="Colleague welcoming you to the Creative Thinks Media office" src={womanShut} sizes={SIZES.woman} part="woman-eyes" hidden />
      </Figure>
      {/* in front of the desk's right end, hand on his hip */}
      <Figure part="man" style={{ left: "64.37%", top: "1.72%", width: "24.68%", aspectRatio: "640/1680" }} origin="50% 99.3%">
        <Layer alt="Team member at the Creative Thinks Media reception" src={man} sizes={SIZES.man} />
        <Layer alt="Team member at the Creative Thinks Media reception" src={manShut} sizes={SIZES.man} part="man-eyes" hidden />
      </Figure>
    </div>
  );
}
