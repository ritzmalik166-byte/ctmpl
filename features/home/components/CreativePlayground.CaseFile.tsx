import Image from "next/image";
import {
  caseFileLabels,
  caseFilePhoto,
  caseFilePrint,
  caseFileSheet,
  caseFileStamp,
  INITIAL_CASE,
  playgroundCases,
} from "../constants/creativePlayground.constants";
import { CaseSheet } from "./CreativePlayground.CaseSheet";
import { CreativeCaption, CreativeShot } from "./CreativePlayground.Creatives";
import { cn } from "@/lib/utils/cn";
import stampApproved from "@/public/images/website/home/creative-playground/case-file/stamp-approved.png";
// the same cloths and card as the newspaper floor's production file (Print.File), so the two read as one studio's files
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";
import linenIvory from "@/public/images/website/services/print/file/linen-ivory.webp";
import cardTex from "@/public/images/website/services/print/file/card.webp";

/** The file artwork's size (px); everything below is placed in its px. */
const FILE = { width: 670, height: 413 } as const;
const fileX = (px: number) => `${(px / FILE.width) * 100}%`;
const fileY = (px: number) => `${(px / FILE.height) * 100}%`;
const box = ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) => ({
  left: fileX(left),
  top: fileY(top),
  width: fileX(width),
  height: fileY(height),
});

/** The portfolio's colours (Print.File's). */
const C = { cover: "#24303f", foil: "#c9a862", foilLight: "#ead7a6", board: "#f6efe2", pocket: "#e6dccb", red: "#e53926" } as const;
/** The two boards inside the cover, and the pocket's top edge on the left one. */
const BOARDS = { top: 44, height: 355, left: 16, right: 343, width: 311 } as const;

/** A wire paper clip over the print's corner. */
function PaperClip({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 26 64" className={cn("absolute h-[64px] w-[26px] overflow-visible drop-shadow-[0_1.5px_1.2px_rgba(31,22,12,0.3)]", className)}>
      <path d="M8 6 v44 a7 7 0 0 0 14 0 v-50 a11 11 0 0 0 -22 0 v46" fill="none" stroke="#9aa3ab" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 6 v44 a7 7 0 0 0 14 0" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

/** The black binder clip holding the docket, its wire handles folded down onto it. */
function BinderClip({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 42" className={cn("absolute h-[42px] w-[52px] overflow-visible drop-shadow-[0_2px_1.6px_rgba(31,22,12,0.3)]", className)}>
      <path d="M7 16 l-5 22 q24 9 48 0 l-5 -22" fill="none" stroke="#9ca4ab" strokeWidth="2" strokeLinejoin="round" />
      <path d="M2 0 h48 l-4 18 h-40 Z" fill="#26282c" />
      <rect x="4" y="0" width="44" height="3" fill="#4a4e55" />
    </svg>
  );
}

/**
 * The open case file on the desk (670 × 413), in the newspaper floor's
 * production-file styling: a navy linen hard cover, open, its label foiled at
 * the top left and a dashed foil stitch round it; two ivory linen boards
 * inside, with an index tab per client over the right one (pick one to open
 * that client's file) and a red elastic strap slipped off the right edge. On
 * the left board the client's work is a 4:3 print held by a paper clip, its
 * name under it, over a die-cut pocket where the APPROVED stamp lands; on the
 * right the client's docket is clipped on a stack of card, and the pen writes
 * it out (CaseSheet). Every case's print and docket are here; the open case's
 * (`active`) show.
 */
export function CaseFile({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  const { inset, height: photoHeight } = caseFilePhoto;
  const photoWidth = caseFilePrint.width - inset * 2;
  const count = playgroundCases.length;
  const tabW = (BOARDS.width - 14) / count;
  const linen = (src: string) => ({ backgroundImage: `url(${src})`, backgroundSize: "256px 256px" });
  return (
    <div data-file="folder" className="absolute top-[474px] left-[513px] h-[413px] w-[670px]">
      {/* the cover: navy linen with a soft sheen and a foil stitch, the spine down the middle */}
      <div className="absolute inset-0 overflow-hidden rounded-[14px] shadow-[0_18px_30px_-10px_rgba(31,22,12,0.42),0_3px_6px_rgba(31,22,12,0.22)]" style={{ backgroundColor: C.cover }}>
        <div className="absolute inset-0" style={linen(linenNavy.src)} />
        <div className="absolute inset-0 bg-linear-to-br from-white/[0.07] via-transparent to-white/[0.06]" />
        <span className="absolute inset-y-0 left-[327px] w-4 bg-linear-to-r from-black/25 via-white/[0.06] to-black/25" />
      </div>
      <span aria-hidden="true" className="absolute inset-[6px] rounded-[10px] border-[0.8px] border-dashed" style={{ borderColor: "rgba(201,168,98,0.45)" }} />

      {/* the label, foiled on the cover: the studio's mark, "Case file", and this file's number and client */}
      <div className="absolute top-[13px] left-[22px] flex items-center gap-[8px]">
        <span aria-hidden="true" className="grid size-[17px] place-items-center rounded-[3px] border" style={{ borderColor: C.foil }}>
          <span className="size-[7px] rounded-[1px]" style={{ backgroundColor: C.red }} />
        </span>
        <div className="flex flex-col gap-[3px]">
          <p className="font-instrument text-[11px] leading-none font-bold tracking-[0.2px]" style={{ color: C.foilLight }}>
            {caseFileLabels.title}
          </p>
          <p className="font-inter text-[6px] leading-none font-bold tracking-[1.4px] uppercase" style={{ color: C.foil }}>
            {`No. ${String(active + 1).padStart(2, "0")} · ${playgroundCases[active].file.client} · ${playgroundCases[active].file.campaign}`}
          </p>
        </div>
      </div>

      {/* an index tab per client, over the right board: the open file's stands up in red */}
      <div role="tablist" aria-label={caseFileLabels.title} className="absolute" style={{ left: BOARDS.right + 7, top: 24, width: BOARDS.width - 14, height: BOARDS.top - 22 }}>
        {playgroundCases.map(({ client }, i) => (
          <button
            key={client}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => onSelect(i)}
            className={cn(
              "absolute bottom-0 flex h-[19px] cursor-pointer items-start justify-center rounded-t-[5px] pt-[5px] font-inter text-[6.6px] leading-none font-bold tracking-[0.2px] whitespace-nowrap transition-[background-color,color,translate] duration-300 outline-none focus-visible:ring-1 focus-visible:ring-[#ead7a6]",
              i === active ? "-translate-y-[3px] bg-brand-red text-white" : "bg-[#d9cdb6] text-[#5d6470] hover:bg-[#efe6d3]"
            )}
            style={{ left: i * tabW, width: tabW - 2 }}
          >
            {client.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* the two ivory linen boards, shaded into the gutter */}
      {[BOARDS.left, BOARDS.right].map((left) => (
        <div
          key={left}
          className="absolute overflow-hidden rounded-[5px] shadow-[0_1.5px_1.2px_rgba(31,22,12,0.25)]"
          style={{ left, top: BOARDS.top, width: BOARDS.width, height: BOARDS.height, backgroundColor: C.board }}
        >
          <div className="absolute inset-0" style={linen(linenIvory.src)} />
        </div>
      ))}
      <span aria-hidden="true" className="absolute w-5 bg-linear-to-l from-[rgba(60,40,15,0.16)] to-transparent" style={{ left: BOARDS.left + BOARDS.width - 20, top: BOARDS.top, height: BOARDS.height }} />
      <span aria-hidden="true" className="absolute w-5 bg-linear-to-r from-[rgba(60,40,15,0.16)] to-transparent" style={{ left: BOARDS.right, top: BOARDS.top, height: BOARDS.height }} />

      {/* the left board's die-cut pocket, with the studio's name */}
      <svg aria-hidden="true" viewBox={`0 0 ${FILE.width} ${FILE.height}`} className="pointer-events-none absolute inset-0 size-full">
        <path d="M16 345 H244 q7 0 11 -5 l18 -20 q4 -5 11 -5 H327 V399 H21 q-5 0 -5 -5 Z" fill={C.pocket} opacity="0.6" />
        <path d="M16 345 H244 q7 0 11 -5 l18 -20 q4 -5 11 -5 H327" fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="0.8" />
        <text x="30" y="390" className="font-inter" fontSize="5.8" fontWeight="700" letterSpacing="1.5" fill="#a2927a">
          CREATIVE THINKS MEDIA · CASE FILE
        </text>
      </svg>

      {/* the elastic strap, slipped off the right board */}
      <span aria-hidden="true" className="absolute top-0 h-full w-[6px]" style={{ left: 658, backgroundColor: C.red }}>
        <span className="absolute inset-y-0 left-[1.2px] w-[1.2px] bg-white/20" />
      </span>

      {/* the client's work: a 4:3 print, clipped on (each case's own; the open one shows) */}
      <div className="absolute" style={{ ...box(caseFilePrint), rotate: `${caseFilePrint.rotate}deg` }}>
        {playgroundCases.map(({ client, creative, file }, i) => (
          <div
            key={client}
            data-cover={i}
            className="absolute inset-0 bg-[#fffdf8] shadow-[0_10px_16px_-8px_rgba(31,22,12,0.45),0_1px_2px_rgba(31,22,12,0.22)]"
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
        <PaperClip className="-top-[14px] left-[30px]" />
      </div>

      {/* the docket: a stack of card, the client's sheet on top, held by a binder clip */}
      <div aria-hidden="true" className="absolute rotate-[2.2deg] rounded-[5px] bg-[#f1e9da] shadow-[0_2px_3px_rgba(31,22,12,0.2),0_8px_14px_rgba(31,22,12,0.12)]" style={box(caseFileSheet)} />
      <div aria-hidden="true" className="absolute -rotate-[1.1deg] rounded-[5px] bg-[#f7f1e5] shadow-[0_2px_3px_rgba(31,22,12,0.2),0_8px_14px_rgba(31,22,12,0.12)]" style={box(caseFileSheet)} />
      {playgroundCases.map(({ client, file }, i) => (
        <CaseSheet
          key={client}
          index={i}
          total={count}
          file={file}
          open={i === active}
          initiallyShown={i === INITIAL_CASE}
          card={cardTex.src}
          style={{ ...box(caseFileSheet), opacity: i === INITIAL_CASE ? 1 : 0 }}
        />
      ))}
      <BinderClip className="top-[47px] left-[472px] z-[2]" />

      {/* APPROVED, stamped on the pocket of each new file */}
      <div data-file="stamp" className="absolute" style={box(caseFileStamp)}>
        <Image src={stampApproved} alt="Approved" title="Approved" fill sizes="14vw" className="pointer-events-none" />
      </div>
    </div>
  );
}
