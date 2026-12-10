import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { heroContent } from "../constants/about.constants";
import { Pin, Tape, Tilted } from "./Paper";
import ScaledStage from "./ScaledStage";
import whiteboardRoom from "@/public/images/website/about/whiteboard-room.png";
import womanBody from "@/public/images/website/about/woman-body.png";
import womanHead from "@/public/images/website/about/woman-head.png";
import womanEyes from "@/public/images/website/about/woman-eyes-open.png";
import womanArm from "@/public/images/website/about/woman-arm.png";
import manBody from "@/public/images/website/about/man2-body.png";
import manLegs from "@/public/images/website/about/man2-legs-planted.png";
import manArmLeft from "@/public/images/website/about/man2-arm-left.png";
import manArmRight from "@/public/images/website/about/man2-arm-right.png";
import manHead from "@/public/images/website/about/man2-head.png";
import manEyes from "@/public/images/website/about/man2-eyes-open.png";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";

/**
 * The hero's "Room 02 · The whiteboard" picture: a framed scene of the
 * whiteboard room with two paper-cut colleagues, a caption tag and a paper
 * plane gliding in. Drawn in Figma px (794 × 555, from x 560 / y 86 of the
 * hero) and shrunk to fit on smaller screens.
 */

type Box = { left: number; top: number; width: number; height: number; rotate?: number };

/** A layer of the paper puppets, at its Figma box (rotated around its centre). */
function Layer({ src, box }: { src: StaticImageData; box: Box }) {
  const style: CSSProperties = { left: box.left, top: box.top, width: box.width, height: box.height, rotate: box.rotate ? `${box.rotate}deg` : undefined };
  return (
    <div className="absolute" style={style}>
      <Image src={src} alt="" fill sizes="190px" className="pointer-events-none select-none" />
    </div>
  );
}

const WOMAN: Box = { left: 498.42, top: 131.76, width: 184.294, height: 326.857 };
const MAN: Box = { left: 672.39, top: 104.75, width: 185.469, height: 354.482 };

function HeroScene() {
  const { board, caption, sceneAlt } = heroContent;

  return (
    <ScaledStage width={794} height={555}>
      <div role="img" aria-label={sceneAlt} className="absolute inset-0">
        {/* the paper behind the frame */}
        <div className="absolute top-20 left-[154px] h-[470px] w-[640px] rounded-[28px] bg-[#e8d9c2]" />

        {/* the framed scene */}
        <div className="absolute top-16 left-[140px] h-[470px] w-[640px] overflow-clip rounded-[28px] border-10 border-white bg-[#efe6d6] shadow-[0_14px_30px_0_rgba(61,41,20,0.18)]">
          <div className="absolute top-[-10.1px] left-[-258.16px] h-[478.041px] w-[940.408px] overflow-clip">
            <div className="absolute top-[0.26px] left-0 h-[478.041px] w-[940.408px]">
              <Image src={whiteboardRoom} alt="" fill sizes="940px" priority className="object-cover" />
            </div>
            <Layer src={womanBody} box={WOMAN} />
            <Layer src={manBody} box={MAN} />
            <Layer src={womanHead} box={WOMAN} />
            <Layer src={womanEyes} box={WOMAN} />
            <Layer src={manLegs} box={MAN} />
            <Layer src={manArmLeft} box={{ left: 680.81, top: 100.51, width: 185.469, height: 354.612, rotate: -5.4 }} />
            <Layer src={manArmRight} box={{ left: 670.1, top: 103.51, width: 185.469, height: 354.612, rotate: 1.6 }} />
            <Layer src={manHead} box={MAN} />
            <Layer src={manEyes} box={MAN} />
            <Layer src={womanArm} box={{ left: 511.09, top: 130.94, width: 184.163, height: 326.531, rotate: -7 }} />
          </div>

          {/* written on the whiteboard, anchored to its left edge so it stays on the board */}
          <div className="absolute top-[70px] left-[22px] origin-left rotate-3">
            <p className="font-instrument text-[32px] leading-normal font-bold whitespace-nowrap text-terracotta-deep">{board.motto}</p>
          </div>
          <div className="absolute top-[128px] left-6 origin-left rotate-2">
            <p className="font-instrument text-2xl leading-7 font-bold whitespace-nowrap text-marker-navy">
              {board.est[0]}
              <br />
              {board.est[1]}
            </p>
            <span className="mt-2.5 block h-[3px] w-[160px] bg-[rgb(194_96_62/0.7)]" />
          </div>
        </div>

        <Tape width={90} rotate={3} style={{ left: 464.41, top: 66.34, translate: "-50% -50%" }} />

        {/* the caption tag, pinned under the frame */}
        <Tilted x={340} y={516.5} rotate={3}>
          <div className="flex h-16 items-center rounded-[4px] bg-notepaper px-[22px] drop-shadow-note">
            <p className="font-instrument text-2xl leading-normal font-bold whitespace-nowrap text-marker-navy">{caption}</p>
          </div>
        </Tilted>
        <Pin color="red" style={{ left: 335, top: 469 }} />

        {/* a paper plane gliding in */}
        <Tilted x={78.52} y={48.29} rotate={-2}>
          <Image src={paperAirplane} alt="" width={154} height={90} className="h-[90px] w-[154px] max-w-none opacity-90" />
        </Tilted>
      </div>
    </ScaledStage>
  );
}

export default HeroScene;
