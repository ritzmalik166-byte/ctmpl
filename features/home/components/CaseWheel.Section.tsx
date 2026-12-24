"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import ButtonLink from "@/components/ui/ButtonLink";
import { useScrollReveal } from "@/lib/animations/scrollReveal";
import { useCaseWheel } from "../animations/CaseWheel";
import { caseFilters, caseWheelCopy, folderColors, MIN_SLOTS, wheelCases, type CaseFilter, type WheelCase } from "../constants/caseWheel.constants";
import background from "@/public/images/website/home/case-wheel/background.webp";
import { titleCase } from "@/features/about/components/SectionIntro";

const GRAIN = "bg-[url(/images/website/menu/paper-45.webp)] bg-cover mix-blend-multiply";
const DECKLE = "polygon(0% 1.5%,8% 0%,19% 1.2%,31% 0%,44% 1.3%,57% 0%,70% 1.2%,83% 0%,94% 1.4%,100% 0%,99.2% 50%,100% 100%,90% 98.8%,76% 100%,62% 98.7%,48% 100%,34% 98.8%,20% 100%,7% 98.7%,0% 100%,0.8% 50%)";

/** The tab icons, drawn as simple ink strokes. */
function FilterIcon({ id }: { id: CaseFilter }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "all") return <svg {...common}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></svg>;
  if (id === "branding") return <svg {...common}><path d="m14 4 6 6-9 9H5v-6Z" /><path d="m5 19 5-5" /><circle cx="11.5" cy="12.5" r="1.2" /></svg>;
  if (id === "digital") return <svg {...common}><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8M12 16v4" /></svg>;
  return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="1.5" /><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01" /><path d="m10 13-2 2 2 2M14 13l2 2-2 2" /></svg>;
}

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={dir < 0 ? "rotate-180" : ""}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** A paperclip, bent wire. */
function Clip() {
  return (
    <svg aria-hidden="true" width="18" height="46" viewBox="0 0 18 46" className="absolute -top-[18px] left-[22%] z-[3] drop-shadow-[1px_2px_1px_rgba(40,30,20,0.3)]">
      <path d="M5 30V8a4 4 0 0 1 8 0v26a6 6 0 0 1-12 0V12" fill="none" stroke="#8d8a84" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * One case on the wheel: a cream paper card clipped in front of a kraft
 * folder, the client's logo, the campaign's picture (with a deckled edge), its
 * name and campaign, and an arrow. Hovered (focused, or tapped on a touch
 * screen) the picture lifts away and the case file's notes are typed under it.
 */
function WheelCard({ item, n, copy }: { item: WheelCase; n: number; copy: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-wheel-card aria-hidden={copy || undefined} className="absolute bottom-0 left-1/2 -ml-[calc(var(--card-w)/2)] w-(--card-w) will-change-transform [backface-visibility:hidden]">
      <div data-wheel-inner className="relative">
        {/* the folder behind, its tab sticking up, and a sheet peeking out */}
        <div aria-hidden="true" className="absolute -top-[6%] -right-[7%] bottom-[3%] left-[6%] rounded-[4px] shadow-[2px_4px_10px_rgba(60,40,20,0.25)]" style={{ backgroundColor: folderColors[n % folderColors.length] }}>
          <span className={`absolute inset-0 opacity-60 ${GRAIN}`} />
          <span className="absolute -top-[16px] right-[10%] h-[18px] w-[38%] rounded-t-[6px]" style={{ backgroundColor: folderColors[n % folderColors.length] }} />
        </div>
        <div aria-hidden="true" className="absolute -top-[3%] right-[-3%] bottom-[2%] left-[3%] rotate-[2.5deg] bg-[#f6eedd] shadow-[1px_2px_4px_rgba(60,40,20,0.18)]" />

        <a
          href={caseWheelCopy.projectsHref} title={`${item.client}: ${item.file.campaign}`}
          tabIndex={copy ? -1 : undefined}
          data-open={open || undefined}
          onClick={(e) => {
            // touch screens: the first tap opens the notes, the second follows the link
            if (window.matchMedia("(hover: none)").matches && !open) {
              e.preventDefault();
              setOpen(true);
            }
          }}
          onBlur={() => setOpen(false)}
          className="group relative block bg-[#fbf6ea] p-[7%] pb-[5%] shadow-[0_2px_3px_rgba(60,40,20,0.18),4px_14px_22px_-8px_rgba(60,40,20,0.45)] transition-[translate] duration-500 outline-none group-data-front:translate-y-0 hover:-translate-y-1.5 focus-visible:ring-2 focus-visible:ring-[#d16a42]"
        >
          <span aria-hidden="true" className={`absolute inset-0 opacity-50 ${GRAIN}`} />
          <Clip />
          <div className="relative">
            {/* the logo */}
            <div className="relative mx-auto h-[calc(var(--card-w)*0.2)] w-[70%]">
              <Image src={item.logo} alt={`${item.client} logo`} title={`${item.client} logo`} aria-hidden={copy || undefined} fill sizes="200px" className="object-contain mix-blend-multiply" />
            </div>
            {/* the picture, and the notes typed under it */}
            <div className="relative mt-[6%] aspect-[4/3.4]">
              <div className="absolute inset-0 overflow-hidden border border-dashed border-[rgba(90,60,30,0.25)] bg-[#f3e8d2] p-[6%] font-typewriter text-[clamp(8.5px,calc(var(--card-w)*0.042),11px)] leading-[1.35] text-[#3d3026]">
                <p className="font-bold tracking-[0.08em] text-[#b95534] uppercase">{caseWheelCopy.workLabel}</p>
                <p className="mb-[4%]">{item.file.services}</p>
                <p className="font-bold tracking-[0.08em] text-[#b95534] uppercase">{caseWheelCopy.briefLabel}</p>
                <p className="line-clamp-6">{item.file.brief}</p>
              </div>
              <div className="absolute inset-0 transition-[clip-path,translate,rotate] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] [clip-path:inset(0_0_0_0)] group-hover:-translate-y-1 group-hover:-rotate-2 group-hover:[clip-path:inset(0_0_100%_0)] group-focus-visible:[clip-path:inset(0_0_100%_0)] group-data-open:[clip-path:inset(0_0_100%_0)]" style={{ clipPath: undefined }}>
                <div className="absolute inset-0 shadow-[0_1px_3px_rgba(60,40,20,0.3)]" style={{ clipPath: DECKLE }}>
                  <Image src={item.photo} alt={`${item.client}: ${item.file.campaign}`} title={`${item.client}: ${item.file.campaign}`} aria-hidden={copy || undefined} fill sizes="(min-width: 1280px) 260px, 200px" className="object-cover" draggable={false} />
                </div>
              </div>
            </div>
            {/* name, campaign and the arrow */}
            <div className="mt-[6%] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-instrument text-[clamp(13px,calc(var(--card-w)*0.068),18px)] leading-tight font-bold text-ink-soft">{item.client}</p>
                <p className="truncate font-inter text-[clamp(10px,calc(var(--card-w)*0.048),13px)] text-stone">{item.file.campaign}</p>
              </div>
              <span aria-hidden="true" className="grid size-[clamp(26px,calc(var(--card-w)*0.13),34px)] shrink-0 place-items-center rounded-full border-[1.5px] border-ink-soft text-ink-soft transition-[background-color,color,rotate] duration-300 group-hover:-rotate-45 group-hover:border-[#d16a42] group-hover:bg-[#d16a42] group-hover:text-white">
                <Arrow dir={1} />
              </span>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}

/**
 * "Case file", under the creative playground: the main clients' case files
 * stood round a paper turntable that turns slowly by itself (see useCaseWheel).
 * Tabs over it filter the files; the arrows turn it a card on, quickly.
 *  - lg+: a full screen tall, the heading on the left, the wheel on the right.
 *  - smaller screens: the heading, the tabs, then the wheel (swipe it round).
 */
function CaseWheelSection() {
  const ref = useScrollReveal<HTMLElement>();
  const stage = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<CaseFilter>("all");
  const list = useMemo(() => wheelCases.filter((c) => filter === "all" || c.tags.includes(filter)), [filter]);
  const slots = useMemo(() => {
    const times = Math.max(1, Math.ceil(MIN_SLOTS / list.length));
    return Array.from({ length: list.length * times }, (_, i) => ({ item: list[i % list.length], copy: i >= list.length }));
  }, [list]);
  const wheel = useCaseWheel(stage, slots.length, list.length, filter);

  return (
    <section ref={ref} id="case-files" aria-labelledby="case-files-heading" className="relative isolate overflow-hidden bg-[#efe2c9] py-14 md:py-20 lg:h-svh lg:min-h-[700px] lg:py-0">
      <Image src={background} alt="Paper backdrop behind the client case wheel" title="Paper backdrop behind the client case wheel" aria-hidden="true" fill sizes="100vw" className="-z-10 object-cover object-bottom max-lg:object-[10%_bottom] max-lg:opacity-60" />

      <div className="site-container relative flex flex-col gap-8 lg:h-full lg:flex-row lg:items-center lg:gap-4">
        {/* the heading */}
        <div className="flex flex-col items-start gap-5 lg:-mt-[6vh] lg:w-[34%] lg:shrink-0">
          <div data-sr="label" className="flex items-center gap-3">
            <span className="relative -rotate-3 bg-[#e8cf9f] px-4 py-1.5 font-typewriter text-[15px] font-bold tracking-[0.12em] text-[#3d3026] uppercase shadow-[1px_2px_3px_rgba(60,40,20,0.2)]" style={{ clipPath: "polygon(2% 6%,98% 0,100% 92%,1% 100%)" }}>
              <span aria-hidden="true" className={`absolute inset-0 opacity-60 ${GRAIN}`} />
              <span className="relative">{caseWheelCopy.label}</span>
            </span>
            <svg aria-hidden="true" width="110" height="40" viewBox="0 0 110 40" fill="none" className="text-ink-soft"><path d="M2 12c20-14 40-8 52 6s34 20 54 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
          </div>
                    <h2 id="case-files-heading" data-sr="words" className="text-[clamp(2.25rem,1.5rem+3vw,3.75rem)] leading-[normal] lg:text-[48px] font-bold text-ink-soft">
            {titleCase(caseWheelCopy.heading)}
          </h2>
          <svg aria-hidden="true" viewBox="0 0 260 16" className="-mt-3 w-[min(260px,70%)] text-[#d6a441]"><path d="M3 12C70 3 160 1 257 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" /></svg>
          <p data-sr="rise" className="font-typewriter text-[19px] leading-snug text-ink-soft md:text-[21px]">{caseWheelCopy.tagline}</p>
          <p data-sr="rise" className="max-w-[300px] font-typewriter text-[15px] leading-normal text-stone">{caseWheelCopy.intro}</p>
          <div data-sr="rise" className="mt-2">
            <ButtonLink href={caseWheelCopy.projectsHref} title={caseWheelCopy.viewAll} variant="folded">
              <span className="normal-case">{caseWheelCopy.viewAll}</span>
            </ButtonLink>
          </div>
        </div>

        {/* the tabs and the wheel */}
        <div className="flex min-w-0 flex-1 flex-col items-center lg:h-full lg:justify-center lg:gap-4 lg:py-8">
          <div role="tablist" aria-label={caseWheelCopy.filtersLabel} className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#fbf3e3] p-1.5 lg:p-2 shadow-[0_2px_4px_rgba(60,40,20,0.12),0_8px_22px_-10px_rgba(60,40,20,0.35)] [scrollbar-width:none]">
            {caseFilters.map((f, i) => (
              <span key={f.id} className="flex shrink-0 items-center">
              {i > 0 && <span aria-hidden="true" className="mx-1 h-6 w-px bg-[rgba(90,60,30,0.22)]" />}
              <button
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 font-inter text-[13px] lg:px-6 lg:py-3 lg:text-[15px] font-semibold whitespace-nowrap text-ink-soft transition-[background-color,color,scale] duration-300 hover:bg-[#f1e2c6] active:scale-95 aria-selected:bg-[linear-gradient(100deg,#d16a42_50%,#b95534_50.3%)] aria-selected:text-white md:px-5 md:text-sm"
              >
                <FilterIcon id={f.id} />
                {f.label}
              </button>
              </span>
            ))}
          </div>

          {/* the wheel: the cards round the turntable, the arrows either side */}
          <div className="relative mt-6 w-full [--card-w:168px] md:[--card-w:200px] lg:mt-2 lg:[--card-w:clamp(210px,29vh,290px)]">
            <div ref={stage} className="relative h-[calc(var(--card-w)*2.2)] touch-pan-y select-none [perspective:1500px] [perspective-origin:50%_25%]">
              {/* the turntable: a cream paper drum with a sage-green top, a gold ring round it; the dots are on its rim */}
              <div aria-hidden="true" className="absolute bottom-0 left-1/2 h-[calc(var(--card-w)*0.52)] w-[min(98%,calc(var(--card-w)*4.3))] -translate-x-1/2">
                {/* the drum's side, shaded round */}
                <span className="absolute inset-x-0 top-[calc(var(--card-w)*0.14)] bottom-0 rounded-b-[50%_calc(var(--card-w)*0.14)] bg-[linear-gradient(90deg,#d9c39b,#f3e6cb_30%,#f6ead2_55%,#e2cda6_85%,#cdb48a)] shadow-[0_22px_34px_-14px_rgba(60,40,20,0.5)]">
                  <span className={`absolute inset-0 rounded-[inherit] opacity-60 ${GRAIN}`} />
                </span>
                {/* the top: a cream lip and the green card on it */}
                <span className="absolute inset-x-0 top-0 h-[calc(var(--card-w)*0.28)] rounded-[50%] bg-[#efe0c2] shadow-[0_2px_0_rgba(120,90,50,0.25)]" />
                <span className="absolute inset-x-[2%] top-[calc(var(--card-w)*0.015)] h-[calc(var(--card-w)*0.24)] rounded-[50%] bg-[#5f7a5a] shadow-[inset_0_-8px_14px_rgba(0,0,0,0.22)]">
                  <span className={`absolute inset-0 rounded-[50%] opacity-50 ${GRAIN}`} />
                </span>
              </div>
              {/* the gold ring, orbiting round the drum (its front half) */}
              <span aria-hidden="true" className="absolute bottom-[calc(var(--card-w)*0.2)] left-1/2 h-[calc(var(--card-w)*0.36)] w-[min(108%,calc(var(--card-w)*4.75))] -translate-x-1/2 rounded-[50%] border-[1.5px] border-[#c8a252] [mask-image:linear-gradient(180deg,transparent_45%,#000_55%)]" />
              <div className="absolute inset-x-0 top-0 bottom-[calc(var(--card-w)*0.36)] [transform-style:preserve-3d]">
                {slots.map(({ item, copy }, i) => (
                  <WheelCard key={`${filter}-${i}`} item={item} n={i} copy={copy} />
                ))}
              </div>
            </div>

            {(["previous", "next"] as const).map((which) => (
              <button
                key={which}
                type="button"
                aria-label={caseWheelCopy[which]}
                onClick={() => wheel.current.spin(which === "next" ? 1 : -1)}
                className={`absolute top-[40%] z-[300] grid size-11 place-items-center rounded-full bg-[#f3e4c6] text-ink-soft shadow-[0_2px_4px_rgba(60,40,20,0.2),0_8px_16px_-8px_rgba(60,40,20,0.4)] transition-[background-color,color,scale] duration-300 hover:scale-110 hover:bg-[#d16a42] hover:text-white active:scale-95 md:size-[52px] ${which === "next" ? "right-0" : "left-0"}`}
              >
                <Arrow dir={which === "next" ? 1 : -1} />
              </button>
            ))}

            {/* which case is at the front */}
            <div className="absolute inset-x-0 bottom-[calc(var(--card-w)*0.11+44px)] z-[300] flex lg:bottom-[calc(var(--card-w)*0.11)] justify-center gap-2.5">
              {list.map((c, i) => (
                <button key={`${filter}-${c.client}`} type="button" data-wheel-dot aria-label={c.client} onClick={() => wheel.current.goTo(i)} className="size-3 rounded-full border border-[#c8a252] bg-[#f1e2c3] transition-[background-color,scale] duration-300 hover:scale-125 data-active:scale-110 data-active:border-ink-soft data-active:bg-ink-soft" />
              ))}
            </div>
            <p className="mt-4 text-center font-caveat text-lg text-stone lg:hidden">{caseWheelCopy.hint}</p>
          </div>
        </div>
      </div>

      {/* the note left on the floor */}
      <div aria-hidden="true" className="absolute right-[5%] bottom-[5%] hidden -rotate-6 bg-[#f8eedb] px-6 py-3 font-caveat text-[22px] leading-tight text-ink-soft shadow-[1px_3px_8px_rgba(60,40,20,0.25)] xl:block" style={{ clipPath: "polygon(0 4%,100% 0,98% 96%,2% 100%)" }}>
        <span className={`absolute inset-0 opacity-50 ${GRAIN}`} />
        <span className="relative block">{caseWheelCopy.note[0]}</span>
        <span className="relative block pl-4">{caseWheelCopy.note[1]}</span>
      </div>
    </section>
  );
}

export default CaseWheelSection;
