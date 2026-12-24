import Image from "next/image";
import { bestOrNothingContent } from "../constants/about.constants";
import { cn } from "@/lib/utils/cn";
import stampApproved from "@/public/images/website/home/creative-playground/case-file/stamp-approved.png";
// the home playground's case file cloths and card (the newspaper floor's production file), so all the studio's files match
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";
import linenIvory from "@/public/images/website/services/print/file/linen-ivory.webp";
import cardTex from "@/public/images/website/services/print/file/card.webp";

/** The portfolio's colours (the home case file's). */
const C = { cover: "#24303f", foil: "#c9a862", foilLight: "#ead7a6", board: "#f6efe2", pocket: "#e6dccb", red: "#e53926", ink: "#3f3a36" } as const;
const linen = (src: string) => ({ backgroundImage: `url(${src})`, backgroundSize: "256px 256px" });

/** A wire paper clip over a card's corner. */
function PaperClip({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 26 64" className={cn("absolute h-[58px] w-[24px] overflow-visible drop-shadow-[0_1.5px_1.2px_rgba(31,22,12,0.3)]", className)}>
      <path d="M8 6 v44 a7 7 0 0 0 14 0 v-50 a11 11 0 0 0 -22 0 v46" fill="none" stroke="#9aa3ab" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 6 v44 a7 7 0 0 0 14 0" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

/** The black binder clip holding the docket. */
function BinderClip({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 42" className={cn("absolute h-[38px] w-[48px] overflow-visible drop-shadow-[0_2px_1.6px_rgba(31,22,12,0.3)]", className)}>
      <path d="M7 16 l-5 22 q24 9 48 0 l-5 -22" fill="none" stroke="#9ca4ab" strokeWidth="2" strokeLinejoin="round" />
      <path d="M2 0 h48 l-4 18 h-40 Z" fill="#26282c" />
      <rect x="4" y="0" width="44" height="3" fill="#4a4e55" />
    </svg>
  );
}

/** One of the two ivory linen boards inside the cover. */
function Board({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative rounded-[6px] shadow-[0_1.5px_1.2px_rgba(31,22,12,0.25)]", className)} style={{ backgroundColor: C.board }}>
      <div aria-hidden="true" className="absolute inset-0 rounded-[6px]" style={linen(linenIvory.src)} />
      {children}
    </div>
  );
}

/**
 * The "Best or nothing" case file, in the home playground's case-file styling: a navy linen
 * hard cover, its label foiled at the top, a dashed foil stitch and a red elastic strap; two
 * ivory linen boards inside. On the left, the motto on a cream card held by a paper clip, over
 * the die-cut pocket where the APPROVED stamp lands; on the right, the docket clipped on a
 * stack of card, the case written on it row by row between dotted rules.
 *
 * Real, fluid HTML (not a scaled picture), so the writing keeps its size on every screen:
 * the boards sit side by side once the file is 480px wide and stack below that.
 */
function CaseFile({ className }: { className?: string }) {
  const { motto, caseFile } = bestOrNothingContent;
  const [title, ...rows] = caseFile;

  return (
    <div data-ab="folder" className={cn("@container/file relative", className)}>
      {/* the cover */}
      <div
        className="relative rounded-[16px] px-2.5 pt-[52px] pb-3 shadow-[0_18px_30px_-10px_rgba(31,22,12,0.42),0_3px_6px_rgba(31,22,12,0.22)] @[480px]/file:px-3.5 @[480px]/file:pb-4"
        style={{ backgroundColor: C.cover }}
      >
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[16px]">
          <div className="absolute inset-0" style={linen(linenNavy.src)} />
          <div className="absolute inset-0 bg-linear-to-br from-white/[0.07] via-transparent to-white/[0.06]" />
          {/* the spine, between the boards once they sit side by side */}
          <span className="absolute inset-y-0 left-[calc(50%-8px)] hidden w-4 bg-linear-to-r from-black/25 via-white/[0.06] to-black/25 @[480px]/file:block" />
        </div>
        <span aria-hidden="true" className="absolute inset-[6px] rounded-[11px] border-[0.8px] border-dashed" style={{ borderColor: "rgba(201,168,98,0.45)" }} />
        {/* the elastic strap, slipped off the right edge */}
        <span aria-hidden="true" className="absolute inset-y-0 right-[12px] w-[6px]" style={{ backgroundColor: C.red }}>
          <span className="absolute inset-y-0 left-[1.2px] w-[1.2px] bg-white/20" />
        </span>

        {/* the label, foiled on the cover */}
        <div className="absolute top-[15px] left-[22px] flex items-center gap-2.5 pr-8">
          <span aria-hidden="true" className="grid size-[20px] shrink-0 place-items-center rounded-[3px] border" style={{ borderColor: C.foil }}>
            <span className="size-[8px] rounded-[1px]" style={{ backgroundColor: C.red }} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-instrument text-[14px] leading-none font-bold tracking-[0.2px]" style={{ color: C.foilLight }}>
              Case file
            </p>
            <p className="truncate font-inter text-[8.5px] leading-none font-bold tracking-[1.4px] uppercase" style={{ color: C.foil }}>
              {`No. 08 · ${title.value} · Best or nothing`}
            </p>
          </div>
        </div>

        <div className="relative grid gap-3 pr-3 @[480px]/file:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] @[480px]/file:gap-4">
          {/* left board: the motto, clipped on, over the pocket and its stamp */}
          <Board className="flex flex-col px-5 pt-7 pb-0 @[480px]/file:px-6">
            <div
              data-ab="motto"
              className="relative mx-auto w-full max-w-[300px] rounded-[3px] bg-[#fffaf0] px-6 pt-6 pb-7 shadow-[0_10px_16px_-8px_rgba(31,22,12,0.45),0_1px_2px_rgba(31,22,12,0.22)]"
              style={{ rotate: "-2.5deg" }}
            >
              {/* faint rules on the card */}
              <span
                aria-hidden="true"
                className="absolute inset-x-4 top-[58px] bottom-5 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,rgba(120,150,190,0.22)_27px,rgba(120,150,190,0.22)_28px)]"
              />
              <PaperClip className="-top-[16px] right-[28px]" />
              <p className="relative font-inter text-[11px] leading-none font-extrabold tracking-[2px] text-[#b08a55] uppercase">{motto.label}</p>
              <p className="relative mt-3 font-instrument text-[32px] leading-[1.08] font-bold tracking-[-0.8px] whitespace-nowrap text-ink-warm @[480px]/file:text-[clamp(24px,4.6cqw,36px)]">
                {motto.lines[0]}
                <br />
                {motto.lines[1]}
              </p>
            </div>

            {/* the die-cut pocket, with the studio's name, and the APPROVED stamp on it */}
            <div className="relative mt-7 -mx-5 min-h-[124px] flex-1 @[480px]/file:-mx-6">
              <svg aria-hidden="true" viewBox="0 0 300 92" preserveAspectRatio="none" className="absolute inset-0 size-full">
                <path d="M0 26 H190 q7 0 11 -5 l14 -15 q4 -5 11 -5 H300 V92 H0 Z" fill={C.pocket} opacity="0.65" />
                <path d="M0 26 H190 q7 0 11 -5 l14 -15 q4 -5 11 -5 H300" fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
              </svg>
              <p className="absolute bottom-3 left-5 font-inter text-[8px] leading-none font-bold tracking-[1.5px] text-[#a2927a] @[480px]/file:left-6">CREATIVE THINKS MEDIA · CASE FILE</p>
              <div data-ab="approved" className="absolute top-[30px] right-4 h-[52px] w-[128px]" style={{ rotate: "-7deg" }}>
                <Image src={stampApproved} alt="Approved" title="Approved" fill sizes="128px" className="pointer-events-none object-contain" />
              </div>
            </div>
          </Board>

          {/* right board: the docket, clipped on a stack of card */}
          <Board className="px-3.5 pt-5 pb-4 @[480px]/file:px-4">
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-0 rotate-[1.6deg] rounded-[5px] bg-[#f1e9da] shadow-[0_2px_3px_rgba(31,22,12,0.2)]" />
              <div aria-hidden="true" className="absolute inset-0 -rotate-[0.9deg] rounded-[5px] bg-[#f7f1e5] shadow-[0_2px_3px_rgba(31,22,12,0.2)]" />
              <div
                className="relative rounded-[5px] px-5 pt-8 pb-5 shadow-[0_2px_3px_rgba(31,22,12,0.2),0_8px_14px_rgba(31,22,12,0.12)]"
                style={{ backgroundColor: "#fbf6ec", backgroundImage: `url(${cardTex.src})`, backgroundSize: "256px 256px" }}
              >
                <BinderClip className="-top-[14px] left-[calc(50%-24px)] z-[2]" />
                <dl>
                  {/* the case's name, underlined */}
                  <div data-ab="row" className="border-b border-dotted border-[#cdbb9d] pb-2.5">
                    <dt className="font-inter text-[9.5px] leading-none font-extrabold tracking-[1.8px] text-[#b08a55] uppercase">{title.label}</dt>
                    <dd className="mt-1.5 font-instrument text-[22px] leading-[1.1] font-bold" style={{ color: C.ink }}>
                      <span className="underline decoration-brand-red decoration-2 underline-offset-[5px]">{title.value}</span>
                    </dd>
                  </div>
                  {rows.map((row, i) => (
                    <div data-ab="row" key={row.label} className={cn("py-2.5", i < rows.length - 1 && "border-b border-dotted border-[#cdbb9d]")}>
                      <dt className="font-inter text-[9.5px] leading-[1.3] font-extrabold tracking-[1.6px] text-[#b08a55] uppercase">{row.label}</dt>
                      <dd
                        className={cn(
                          "mt-1",
                          row.value.length > 40
                            ? "font-inter text-[13.5px] leading-[1.45] font-medium text-stone"
                            : "font-instrument text-[16.5px] leading-[1.25] font-bold",
                        )}
                        style={row.value.length > 40 ? undefined : { color: row.label === "OUR DECISION" ? "#c2382b" : C.ink }}
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Board>
        </div>
      </div>
    </div>
  );
}

export default CaseFile;
