import Image from "next/image";
import {
  caseFilePhoto,
  caseFileSheet,
  caseFileStamp,
  INITIAL_CASE,
  playgroundCases,
} from "../constants/creativePlayground.constants";
import caseFolder from "@/public/images/website/home/creative-playground/case-file/folder-empty.png";
import { CaseSheet } from "./CreativePlayground.CaseSheet";
import { CreativeCaption, CreativeShot } from "./CreativePlayground.Creatives";
import paperclip from "@/public/images/website/home/creative-playground/case-file/paperclip.png";
import stampApproved from "@/public/images/website/home/creative-playground/case-file/stamp-approved.png";

/** px of the 670 × 413 case-file artwork → % of it. */
const fileX = (px: number) => `${(px / 670) * 100}%`;
const fileY = (px: number) => `${(px / 413) * 100}%`;
const box = ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) => ({
  left: fileX(left),
  top: fileY(top),
  width: fileX(width),
  height: fileY(height),
});

/**
 * The open case file on the desk (670 × 413): the folder, the client's work
 * clipped in a polaroid on the left, the typed sheet on the right and the APPROVED stamp. Every
 * case's work and sheet are here; the open case's (`active`) show.
 */
export function CaseFile({ active }: { active: number }) {
  return (
    <div data-file="folder" className="absolute top-[474px] left-[513px] h-[413px] w-[670px]">
      <Image src={caseFolder} alt="" fill sizes="46.6vw" className="pointer-events-none" />

      {/* the client's work, on the polaroid (each case's own; the open one shows) */}
      <div className="absolute" style={{ ...box(caseFilePhoto), rotate: `${caseFilePhoto.rotate}deg` }}>
        {playgroundCases.map(({ client, creative, file }, i) => (
          <div key={client} data-cover={i} className="absolute inset-0" style={{ opacity: i === INITIAL_CASE ? 1 : 0 }}>
            <div className="absolute inset-0 overflow-hidden">
              <CreativeShot client={client} creative={creative} open={i === active} sizes="18.8vw" />
            </div>
            {/* the client and what we did for them, written in the polaroid's margin */}
            <CreativeCaption client={client} services={file.services} className="absolute inset-x-[4%] top-[calc(100%+9px)]" />
          </div>
        ))}
      </div>
      <Image src={paperclip} alt="" fill sizes="46.6vw" className="pointer-events-none" />

      {/* the typed sheet */}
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

      {/* APPROVED, stamped on each new file */}
      <div data-file="stamp" className="absolute" style={box(caseFileStamp)}>
        <Image src={stampApproved} alt="Approved" fill sizes="14.9vw" className="pointer-events-none" />
      </div>
    </div>
  );
}
