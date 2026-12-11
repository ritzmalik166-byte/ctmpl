import Image, { type StaticImageData } from "next/image";
import { testimonialsContent } from "../constants/about.constants";
import body from "@/public/images/website/about/arjun-body.png";
import head from "@/public/images/website/about/arjun-head.png";
import arm from "@/public/images/website/about/arjun-arm.png";
import eyeLeft from "@/public/images/website/about/arjun-eye-left.png";
import eyeRight from "@/public/images/website/about/arjun-eye-right.png";

/** One 302.5 × 453.8 layer of the puppet, at its Figma place in the clip (tilted around its centre). */
function Layer({ src, left, top, rotate }: { src: StaticImageData; left: number; top: number; rotate: number }) {
  return (
    <div className="absolute h-[453.818px] w-[302.545px]" style={{ left, top, rotate: `${rotate}deg` }}>
      <Image src={src} alt="" fill sizes="303px" className="pointer-events-none select-none" />
    </div>
  );
}

/**
 * Arjun waving with his coffee, and his speech bubble inviting your story
 * (Figma "character · Arjun", a 320 × 470 clip, and "speech bubble").
 */
function TestimonialsArjun({ className }: { className?: string }) {
  return (
    <div className={`relative h-[470px] w-[340px] shrink-0 ${className ?? ""}`}>
      <div
        data-ab="puppet"
        role="img"
        aria-label="Arjun, holding a cup of coffee, waving hello."
        className="absolute top-0 left-0 h-[470px] w-[320px] overflow-clip"
      >
        <Layer src={body} left={7.18} top={13.52} rotate={0.4} />
        <Layer src={head} left={4.66} top={13.33} rotate={1.4} />
        <Layer src={arm} left={-1.36} top={15.56} rotate={4.2} />
        <Layer src={eyeLeft} left={4.66} top={13.33} rotate={1.4} />
        <Layer src={eyeRight} left={4.66} top={13.33} rotate={1.4} />
      </div>

      <p
        data-ab="bubble"
        className="absolute top-[22px] left-[170px] h-24 w-[170px] rounded-[18px] bg-white px-4 pt-3.5 font-instrument text-[21px] leading-[23px] font-bold text-marker-navy drop-shadow-note"
      >
        {testimonialsContent.bubble}
      </p>
    </div>
  );
}

export default TestimonialsArjun;
