import Image from "next/image";
import {
  caseFilePhoto,
  caseFilePrint,
  caseFileSheet,
  caseFileStamp,
  INITIAL_CASE,
  playgroundCases,
} from "../constants/creativePlayground.constants";
import { CaseSheet } from "./CreativePlayground.CaseSheet";
import { CreativeCaption, CreativeShot } from "./CreativePlayground.Creatives";
import stampApproved from "@/public/images/website/home/creative-playground/case-file/stamp-approved.png";

/** px of the 670 × 413 case file → % of it. */
const fileX = (px: number) => `${(px / 670) * 100}%`;
const fileY = (px: number) => `${(px / 413) * 100}%`;
const box = ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) => ({
  left: fileX(left),
  top: fileY(top),
  width: fileX(width),
  height: fileY(height),
});

/** A faint kraft grain over the folder's card (two crossed hairline weaves). */
const KRAFT =
  "repeating-linear-gradient(115deg, rgba(120,80,30,0.035) 0 1px, transparent 1px 5px), repeating-linear-gradient(25deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 7px)";

/** A strip of paper tape holding the print down (`rotate` in deg). */
function Tape({ className, rotate, color }: { className: string; rotate: number; color: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute h-[22px] w-[74px] shadow-[0_1px_2px_rgba(80,55,20,0.18)] [mask-image:linear-gradient(90deg,transparent_0,#000_4px,#000_calc(100%-4px),transparent_100%)] ${className}`}
      style={{ rotate: `${rotate}deg`, background: color }}
    />
  );
}

/**
 * The open case file on the desk (670 × 413), drawn in code: a kraft folder
 * (its back on the left with a pocket across the foot, the spine, its front
 * on the right), the client's work as a 4:3 photo print taped in on the left
 * with its name penned under it, the ruled sheet on the right that the pen
 * writes on, and the APPROVED stamp on the pocket. Every case's print and
 * sheet are here; the open case's (`active`) show.
 */
export function CaseFile({ active }: { active: number }) {
  const { inset, height: photoHeight } = caseFilePhoto;
  const photoWidth = caseFilePrint.width - inset * 2;
  return (
    <div data-file="folder" className="absolute top-[474px] left-[513px] h-[413px] w-[670px]">
      {/* the folder: back (left), spine, front (right) */}
      <div className="absolute inset-0 rounded-[7px] shadow-[0_18px_30px_-12px_rgba(70,45,15,0.45),0_2px_4px_rgba(70,45,15,0.2)]">
        <div className="absolute inset-y-0 left-0 w-[50%] rounded-l-[7px] bg-[#e2be82]" style={{ backgroundImage: KRAFT }} />
        <div className="absolute inset-y-0 right-0 w-[50%] rounded-r-[7px] bg-[#e9ca8f]" style={{ backgroundImage: KRAFT }} />
        {/* the crease */}
        <span className="absolute inset-y-[3px] left-[calc(50%-2px)] w-[4px] bg-linear-to-r from-[#c79f62] via-[#b88f52] to-[#d6b071]" />
        <span className="absolute inset-y-0 left-[50%] w-[18px] bg-linear-to-r from-[rgba(110,75,25,0.16)] to-transparent" />
        {/* the pocket across the foot of the back, its top cut on a gentle slant */}
        <div
          className="absolute bottom-0 left-0 h-[30%] w-[50%] rounded-bl-[7px] bg-[#d9b273] shadow-[0_-2px_4px_rgba(90,60,20,0.18)]"
          style={{ clipPath: "polygon(0 22%, 100% 0, 100% 100%, 0 100%)", backgroundImage: KRAFT }}
        />
        {/* stitched edge of the front */}
        <span className="absolute inset-y-[10px] right-[10px] w-0 border-r-[1.5px] border-dashed border-[rgba(140,100,45,0.35)]" />
      </div>

      {/* the client's work: a 4:3 print, taped in (each case's own; the open one shows) */}
      <div className="absolute" style={{ ...box(caseFilePrint), rotate: `${caseFilePrint.rotate}deg` }}>
        {playgroundCases.map(({ client, creative, file }, i) => (
          <div
            key={client}
            data-cover={i}
            className="absolute inset-0 bg-[#fdfbf6] shadow-[0_10px_16px_-8px_rgba(60,40,15,0.5),0_1px_2px_rgba(60,40,15,0.25)]"
            style={{ opacity: i === INITIAL_CASE ? 1 : 0 }}
          >
            <div
              className="absolute overflow-hidden bg-[#2a2622]"
              style={{ left: `${(inset / caseFilePrint.width) * 100}%`, top: `${(inset / caseFilePrint.height) * 100}%`, width: `${(photoWidth / caseFilePrint.width) * 100}%`, height: `${(photoHeight / caseFilePrint.height) * 100}%` }}
            >
              <CreativeShot client={client} creative={creative} open={i === active} sizes="19vw" />
              {/* a soft sheen across the print */}
              <span className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/14 via-transparent to-black/10" />
            </div>
            {/* the client and what we did for them, in the print's wide bottom border */}
            <CreativeCaption client={client} services={file.services} className="absolute inset-x-[5%]" style={{ top: `${((inset + photoHeight + 8) / caseFilePrint.height) * 100}%` }} />
          </div>
        ))}
        <Tape className="-top-[10px] -left-[22px]" rotate={-38} color="rgba(232,180,76,0.72)" />
        <Tape className="-top-[8px] -right-[24px]" rotate={36} color="rgba(201,113,79,0.6)" />
      </div>

      {/* the ruled sheet the pen writes on */}
      {playgroundCases.map(({ client, file }, i) => (
        <CaseSheet
          key={client}
          index={i}
          file={file}
          open={i === active}
          initiallyShown={i === INITIAL_CASE}
          style={{ ...box(caseFileSheet), opacity: i === INITIAL_CASE ? 1 : 0 }}
        />
      ))}

      {/* APPROVED, stamped on the pocket of each new file */}
      <div data-file="stamp" className="absolute" style={box(caseFileStamp)}>
        <Image src={stampApproved} alt="Approved" fill sizes="14vw" className="pointer-events-none" />
      </div>
    </div>
  );
}
