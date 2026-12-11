import Image, { type StaticImageData } from "next/image";
import body from "@/public/images/website/about/neha-body.png";
import head from "@/public/images/website/about/neha-head.png";
import eyeLeft from "@/public/images/website/about/neha-eye-left.png";
import eyeRight from "@/public/images/website/about/neha-eye-right.png";
import lowerLip from "@/public/images/website/about/neha-lower-lip.png";
import arm from "@/public/images/website/about/neha-arm.png";

/** One 366 × 549 layer of the puppet, at its Figma place in the clip (tilted around its centre). */
function Layer({ src, left, top, rotate }: { src: StaticImageData; left: number; top: number; rotate: number }) {
  return (
    <div className="absolute h-[549px] w-[366px]" style={{ left, top, rotate: `${rotate}deg` }}>
      <Image src={src} alt="" fill sizes="366px" className="pointer-events-none select-none" />
    </div>
  );
}

/**
 * Neha, holding up the rubber stamp beside the case file: a paper puppet in
 * layers (body, head, eyes, lip, arm) inside its 370 × 560 clip (Figma "character · Neha").
 */
function Neha({ className }: { className?: string }) {
  return (
    <div
      data-ab="neha"
      role="img"
      aria-label="Neha, in a green blazer, smiling and holding up a rubber stamp."
      className={`absolute h-[560px] w-[370px] overflow-clip ${className ?? ""}`}
    >
      <Layer src={body} left={12.2} top={11.4} rotate={0.4} />
      <Layer src={head} left={16.5} top={11.3} rotate={-1.1} />
      <Layer src={eyeLeft} left={16.5} top={11.3} rotate={-1.1} />
      <Layer src={eyeRight} left={16.5} top={11.3} rotate={-1.1} />
      <Layer src={lowerLip} left={16.5} top={11.3} rotate={-1.1} />
      <Layer src={arm} left={20.8} top={14} rotate={-3.1} />
    </div>
  );
}

export default Neha;
