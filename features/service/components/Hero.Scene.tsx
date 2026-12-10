import Image, { type StaticImageData } from "next/image";
import { heroContent } from "../constants/service.constants";
import { Pin, Tape, Tilted } from "@/features/about/components/Paper";
import ScaledStage from "@/features/about/components/ScaledStage";
import receptionRoom from "@/public/images/website/service/reception-room.png";
import clerk from "@/public/images/website/service/reception-clerk.png";
import clerkMouth from "@/public/images/website/service/reception-clerk-mouth-closed.png";
import desk from "@/public/images/website/service/reception-desk.png";
import woman from "@/public/images/website/service/reception-woman.png";
import man from "@/public/images/website/service/reception-man.png";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";

/**
 * The hero's "Reception · Pick a floor" picture: a framed view of the CTM
 * reception (the home page's lobby art) with a caption tag and a paper plane
 * gliding in. Drawn in Figma px (794 × 555, from x 560 / y 86 of the hero) and
 * shrunk to fit on smaller screens.
 *
 * Inside the frame the lobby is the home hero's 1440 × 809 scene at 0.602
 * (866.9 × 487, from -237 / -46 of the frame's inside), so everything in it is
 * placed in % of that scene, as on the home page.
 */

/** One full-size layer of the reception picture (they line up exactly). */
function Layer({ src }: { src: StaticImageData }) {
  return <Image src={src} alt="" fill sizes="550px" className="pointer-events-none select-none" />;
}

/** A clock hand, standing on the clock's centre and turned to its hour. */
function Hand({ length, width, color, turn }: { length: string; width: string; color: string; turn: number }) {
  return (
    <span
      className={`absolute bottom-1/2 left-1/2 origin-bottom rounded-full ${color}`}
      style={{ height: length, width, translate: "-50% 0", rotate: `${turn}deg` }}
    />
  );
}

function HeroScene() {
  const { sign, caption, sceneAlt } = heroContent;

  return (
    <ScaledStage width={794} height={555}>
      <div role="img" aria-label={sceneAlt} className="absolute inset-0">
        {/* the paper behind the frame */}
        <div className="absolute top-20 left-[154px] h-[470px] w-[640px] rounded-[28px] bg-[#e8d9c2]" />

        {/* the framed scene */}
        <div className="absolute top-16 left-[140px] h-[470px] w-[640px] overflow-clip rounded-[28px] border-10 border-white bg-[#efe6d6] shadow-[0_14px_30px_0_rgba(61,41,20,0.18)]">
          <div className="@container absolute top-[-46px] left-[-237px] aspect-[1440/809] w-[866.88px]">
            <Image src={receptionRoom} alt="" fill sizes="870px" priority className="object-cover" />

            {/* the wall clock: its face is in the picture; hands at 1:02, CTM in red */}
            <span className="absolute bg-clock-face" style={{ left: "44.236%", top: "18.665%", width: "1.389%", height: "0.865%" }} />
            <span
              className="absolute -translate-x-1/2 font-inter text-[0.694cqw] leading-[normal] font-bold whitespace-nowrap text-terracotta-deep"
              style={{ left: "45.069%", top: "18.665%" }}
            >
              CTM
            </span>
            <div className="absolute aspect-square" style={{ left: "42.188%", top: "11.805%", width: "5.556%" }}>
              <Hand length="22.75%" width="3.25%" color="bg-[#3b3a40]" turn={31} />
              <Hand length="31.5%" width="3.5%" color="bg-[#2a2626]" turn={12} />
              <Hand length="33.25%" width="1.125%" color="bg-terracotta-deep" turn={204} />
              <span className="absolute top-1/2 left-1/2 size-[7.9%] -translate-1/2 rounded-full bg-terracotta-deep" />
            </div>

            {/* the reception: she reads, the receptionist takes a call at the desk, he leans on it */}
            <div className="@container absolute aspect-[612/408]" style={{ left: "31.4%", top: "21.26%", width: "62.8%" }}>
              <Layer src={clerk} />
              <Layer src={clerkMouth} />
              <Layer src={desk} />
              <p className="absolute top-[61.6%] left-[39%] flex h-[13.1%] w-[25.5%] flex-col items-center justify-center text-center leading-none text-[#fbf3e6] [text-shadow:0_1px_0_rgba(90,35,15,0.45)]">
                <span className="font-instrument text-[2.3cqw] font-bold">{sign[0]}</span>
                <span className="mt-[0.4cqw] font-instrument text-[1.75cqw] font-bold tracking-[0.02em] uppercase">{sign[1]}</span>
              </p>
              <Layer src={woman} />
              <Layer src={man} />
            </div>
          </div>
        </div>

        <Tape width={90} rotate={3} style={{ left: 464.41, top: 66.34, translate: "-50% -50%" }} />

        {/* the caption tag, pinned under the frame */}
        <Tilted x={229.15} y={516.5} rotate={3}>
          <div className="relative h-16 w-[250px] rounded-[4px] bg-notepaper drop-shadow-note">
            <p className="absolute top-3.5 left-[18px] font-instrument text-2xl leading-normal font-bold whitespace-nowrap text-marker-navy">{caption}</p>
          </div>
        </Tilted>
        <Pin color="red" style={{ left: 224, top: 469 }} />

        {/* a paper plane gliding in */}
        <Tilted x={78.52} y={48.29} rotate={-2}>
          <Image src={paperAirplane} alt="" width={154} height={90} className="h-[90px] w-[154px] max-w-none opacity-90" />
        </Tilted>
      </div>
    </ScaledStage>
  );
}

export default HeroScene;
