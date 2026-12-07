import type { CSSProperties } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "../constants/service.layout";
import { directoryContent, type Floor } from "../constants/service.constants";

/** 03 · The building directory: seven floors, one service each, as taped-up index cards (Figma 292:532). */
function BuildingDirectorySection() {
  const { eyebrow, headline, floors } = directoryContent;

  return (
    <section id="building-directory" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:h-[1180px] lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[700px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
        </div>

        {/* 290 px cards: four to a row on desktop (filling the 1237 px column), the last three centred under them */}
        <ul className="mt-14 flex flex-wrap justify-center gap-x-[25.67px] gap-y-10 lg:mt-[62px]">
          {floors.map((floor) => (
            <FloorCard key={floor.number} floor={floor} />
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** One floor: its number on a coloured header, the service and a link, with tape across the top. */
function FloorCard({ floor }: { floor: Floor }) {
  const { floorLabel, linkLabel, linkHref } = directoryContent;

  return (
    <li
      id={`floor-${floor.number}`}
      className="relative h-[380px] w-[290px] max-w-full shrink-0 lg:[translate:var(--nudge)]"
      style={{ rotate: `${floor.rotate}deg`, "--nudge": floor.nudge } as CSSProperties}
    >
      <article className="relative size-full overflow-hidden rounded-[8px] bg-index-card drop-shadow-note">
        <header className={`relative h-[120px] text-white ${floor.header}`}>
          <p className="absolute top-[22px] left-6 font-typewriter text-[11px] leading-3 font-bold tracking-[2.8px] text-white/85 uppercase">{floorLabel}</p>
          <p className="absolute top-[44px] left-6 text-[56px] leading-[56px] font-bold tracking-[-1.5px]">{floor.number}</p>
          <span aria-hidden="true" className="absolute top-[32.5px] right-[21.5px] flex size-12 items-center justify-center rounded-full bg-white/20">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="size-5">
              <path d="M10 16V4M10 4l-5 5M10 4l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </header>

        <h3 className="absolute top-[142px] left-6 text-[25px] leading-8 font-semibold tracking-[-0.3px] text-ink-warm">{floor.title}</h3>
        <p className="absolute top-[212px] right-6 left-6 font-inter text-[15.5px] leading-6 text-stone">{floor.text}</p>
        <Link
          href={linkHref}
          className="absolute bottom-[25px] left-6 inline-flex items-center gap-1 border-b-[1.5px] border-terracotta-deep pb-[3px] font-inter text-sm leading-[17px] font-bold text-terracotta-deep"
        >
          {linkLabel}
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" className="size-3">
            <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr-only">: {floor.title}</span>
        </Link>
      </article>
      <Tape width={68} rotate={floor.tapeRotate} className="-top-2.5 left-[calc(50%-34px)]" />
    </li>
  );
}

export default BuildingDirectorySection;
