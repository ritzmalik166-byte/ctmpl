"use client";

import { useReception } from "../animations/Hero.Characters";
import { Layer, type Placement } from "./Puppet";
import clerk from "@/public/images/website/home/hero/reception-team/clerk.png";
import desk from "@/public/images/website/home/hero/reception-team/desk.png";
import woman from "@/public/images/website/home/hero/reception-team/woman.png";
import man from "@/public/images/website/home/hero/reception-team/man.png";
import mouthClosed from "@/public/images/website/home/hero/reception-team/clerk-mouth-closed.png";
import mouthSmall from "@/public/images/website/home/hero/reception-team/clerk-mouth-small.png";
import mouthWide from "@/public/images/website/home/hero/reception-team/clerk-mouth-wide.png";
import mouthRound from "@/public/images/website/home/hero/reception-team/clerk-mouth-round.png";
import womanSmall from "@/public/images/website/home/hero/reception-team/woman-mouth-small.png";
import womanMid from "@/public/images/website/home/hero/reception-team/woman-mouth-mid.png";
import womanWide from "@/public/images/website/home/hero/reception-team/woman-mouth-wide.png";
import womanRound from "@/public/images/website/home/hero/reception-team/woman-mouth-round.png";
import manSmile from "@/public/images/website/home/hero/reception-team/man-smile.png";
// closed eyes, laid over each face for a blink
import clerkShut from "@/public/images/website/home/hero/reception-team/clerk-eyes-closed.png";
import womanShut from "@/public/images/website/home/hero/reception-team/woman-eyes-closed.png";
import manShut from "@/public/images/website/home/hero/reception-team/man-eyes-closed.png";

/**
 * The reception: a woman holding her book, the receptionist on the phone
 * behind the desk, and a man leaning on it, in their terracotta paper blazers.
 * Cut from one picture (hero/Paper-crafted reception team at desk.png, 3:2)
 * into full-size layers that line up exactly, so each can move on its own;
 * at rest they make the original picture. Pivots are % of the picture. The
 * desk's front panel carries the welcome sign (live text, sized to the desk).
 */

const SIZES = "(min-width: 768px) 63vw, 100vw";
/** What's written on the desk's front. */
const RECEPTION_SIGN = ["Welcome to", "Creative Thinks Media"] as const;

export function HeroReception({ style }: { style: Placement }) {
  const ref = useReception();
  return (
    <div ref={ref} className="@container absolute aspect-[612/408]" style={style}>
      {/* behind the desk, on the phone (the laptop and the desk are in front of her) */}
      <div data-part="clerk" className="absolute inset-0 origin-[51.1%_54.9%]">
        <Layer src={clerk} sizes={SIZES} />
        {/* her mouth shapes as she talks (her own, a half-open smile, is the one in between) */}
        <Layer src={mouthClosed} sizes={SIZES} part="mouth-closed" hidden />
        <Layer src={mouthSmall} sizes={SIZES} part="mouth-small" hidden />
        <Layer src={mouthWide} sizes={SIZES} part="mouth-wide" hidden />
        <Layer src={mouthRound} sizes={SIZES} part="mouth-round" hidden />
        <Layer src={clerkShut} sizes={SIZES} part="clerk-eyes" hidden />
      </div>
      <Layer src={desk} sizes={SIZES} />
      {/* the welcome sign on the desk's terracotta panel */}
      <p className="absolute top-[61.6%] left-[39%] flex h-[13.1%] w-[25.5%] flex-col items-center justify-center text-center leading-none text-[#fbf3e6] [text-shadow:0_1px_0_rgba(90,35,15,0.45)]">
        <span className="font-caveat text-[2.3cqw] font-bold">{RECEPTION_SIGN[0]}</span>
        <span className="mt-[0.4cqw] font-instrument text-[1.75cqw] font-bold tracking-[0.02em] uppercase">{RECEPTION_SIGN[1]}</span>
      </p>
      <div data-part="woman" className="absolute inset-0 origin-[23.9%_98.3%]">
        <Layer src={woman} sizes={SIZES} />
        {/* her mouth shapes as she talks (her own, a closed smile, is the one at rest) */}
        <Layer src={womanSmall} sizes={SIZES} part="woman-mouth-small" hidden />
        <Layer src={womanMid} sizes={SIZES} part="woman-mouth-mid" hidden />
        <Layer src={womanWide} sizes={SIZES} part="woman-mouth-wide" hidden />
        <Layer src={womanRound} sizes={SIZES} part="woman-mouth-round" hidden />
        <Layer src={womanShut} sizes={SIZES} part="woman-eyes" hidden />
      </div>
      {/* in front of the desk, his hand resting on it */}
      <div data-part="man" className="absolute inset-0 origin-[76.8%_97.5%]">
        <Layer src={man} sizes={SIZES} />
        {/* a broad, closed-lip smile he breaks into now and then */}
        <Layer src={manSmile} sizes={SIZES} part="man-smile" hidden />
        <Layer src={manShut} sizes={SIZES} part="man-eyes" hidden />
      </div>
    </div>
  );
}
