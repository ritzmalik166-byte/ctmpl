import type { CSSProperties } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading, titleCase } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "../constants/service.layout";
import { floorHref, floors } from "@/features/service-floor/constants/floors";
import { directoryContent, type Floor } from "../constants/service.constants";
import DirectoryReveal from "./Directory.Reveal";

/** 03 · The building directory: ten floors, one service each, as taped-up index cards (Figma 292:532). */
function BuildingDirectorySection() {
  const { eyebrow, headline, floors } = directoryContent;

  return (
    <DirectoryReveal id="building-directory" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[94px] lg:pb-[110px]`}>
        <div className="lg:w-[calc(700px*var(--hs))]">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
        </div>

        {/* 290 px cards: four to a row on desktop (filling the 1237 px column), the last row centred under them; tablets (768–1023): two to a row, stretched edge to edge */}
        <ul data-dir="grid" className="mt-14 flex flex-wrap justify-center gap-x-[calc(25.67px*var(--hs))] gap-y-10 lg:mt-[62px]">
          {floors.map((floor) => (
            <FloorCard key={floor.number} floor={floor} />
          ))}
        </ul>
      </Container>
    </DirectoryReveal>
  );
}

/** The floor page a directory card leads to ("01" → /services/newspaper-ad-services). */
function floorPage(number: string) {
  const floor = floors.find((f) => String(f.number).padStart(2, "0") === number);
  return floor ? floorHref(floor.slug) : directoryContent.linkHref;
}

/**
 * One floor: its number on a coloured header, the service and a link, with
 * tape across the top. The link's hit area covers the whole card.
 */
function FloorCard({ floor }: { floor: Floor }) {
  const { floorLabel, linkLabel } = directoryContent;

  return (
    <li
      id={`floor-${floor.number}`}
      data-dir="slot"
      data-rotate={floor.rotate}
      className="relative h-[380px] w-[290px] max-w-full shrink-0 wide-zoom md:max-lg:w-[calc(50%-25.67px*var(--hs)/2)] lg:[translate:var(--nudge)]"
      style={{ rotate: `${floor.rotate}deg`, "--nudge": floor.nudge } as CSSProperties}
    >
      <div data-dir="float" className="relative size-full">
        <article data-dir="card" className="relative flex size-full flex-col overflow-hidden rounded-[8px] bg-index-card drop-shadow-note">
          <header data-dir="band" className={`relative h-[120px] shrink-0 text-white ${floor.header}`}>
            <p className="absolute top-[22px] left-6 font-inter text-[11px] leading-3 font-bold tracking-[2.8px] text-white/85 uppercase">{floorLabel}</p>
            <p data-dir="num" data-final={floor.number} className="absolute top-[44px] left-6 text-[56px] leading-[56px] font-bold tracking-[-1.5px] tabular-nums">
              {floor.number}
            </p>
            <span data-dir="arrow" aria-hidden="true" className="absolute top-[32.5px] right-[21.5px] flex size-12 items-center justify-center rounded-full bg-white/20">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="size-5">
                <path d="M10 16V4M10 4l-5 5M10 4l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </header>

          <h3 data-dir="title" className="absolute top-[142px] left-6 text-[25px] leading-8 font-semibold tracking-[-0.3px] text-ink-warm">
            {titleCase(floor.title)}
          </h3>
          <p data-dir="text" className="absolute top-[212px] right-6 left-6 font-inter text-[15.5px] leading-6 text-stone">
            {floor.text}
          </p>
          {/* static, so its ::after spans the whole card and makes it one big link */}
          <Link
            href={floorPage(floor.number)} title={`${linkLabel}: ${floor.title}`}
            data-dir="link"
            className="mt-auto mb-[25px] ml-6 inline-flex items-center gap-1 self-start border-b-[1.5px] border-terracotta-deep pb-[3px] font-inter text-sm leading-[17px] font-bold text-terracotta-deep after:absolute after:inset-0 after:z-10 after:rounded-[8px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-terracotta-deep"
          >
            {linkLabel}
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" className="size-3">
              <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="sr-only">: {floor.title}</span>
          </Link>

          {/* a soft light that follows the mouse */}
          <span
            data-dir="sheen"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,30%),rgb(255_255_255/0.5),rgb(255_255_255/0)_55%)] opacity-0 mix-blend-soft-light"
          />
          {/* the card's kraft back, shown while it is dealt face down */}
          <span
            data-dir="back"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#c9a77c] bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.07)_0_6px,transparent_6px_14px)] opacity-0"
          >
            <span className="rounded-full border-2 border-dashed border-white/55 px-4 py-2 font-inter text-xs font-bold tracking-[2.8px] text-white/80 uppercase">
              {floorLabel} {floor.number}
            </span>
          </span>
        </article>
        <Tape data-dir="tape" width={68} rotate={floor.tapeRotate} className="-top-2.5 left-[calc(50%-34px)]" />
      </div>
    </li>
  );
}

export default BuildingDirectorySection;
