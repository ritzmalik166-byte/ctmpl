import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, titleCase } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import { DESKTOP_FIT } from "../constants/service.layout";
import { reasonsContent, type Reason } from "../constants/service.constants";
import WhyChooseUsReveal from "./WhyChooseUs.Reveal";

/** 04 · Why choose our services: five more reasons, on sticky notes pinned to the wall (Figma 292:532). */
function WhyChooseUsSection() {
  const { eyebrow, headline, intro, reasons } = reasonsContent;

  return (
    <WhyChooseUsReveal id="why-choose-us" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:h-[calc(882px*var(--hs))] lg:pt-[94px] lg:pb-0`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:max-w-[calc(620px*var(--hs))]">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} />
          </div>
          <BodyText data-head="lead" className="lg:text-[19px] lg:leading-[30px] lg:mt-[46px] lg:mr-[18.5px] lg:w-[calc(520px*var(--hs))] lg:shrink-0">{intro}</BodyText>
        </div>

        {/* three 396 px notes to a row on desktop, each pinned where Figma has it */}
        <ul data-why="grid" className="mt-14 grid justify-items-center gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-0 lg:block">
          {reasons.map((reason) => (
            <ReasonSticky key={reason.title} reason={reason} />
          ))}
        </ul>
      </Container>
    </WhyChooseUsReveal>
  );
}

/** One reason: a heading and a line or two, on a tilted sticky note. */
function ReasonSticky({ reason }: { reason: Reason }) {
  return (
    <li
      data-why="slot"
      data-rotate={reason.rotate}
      className={cn("relative w-full max-w-[396px] wide-zoom lg:absolute lg:w-[396px]", reason.position)}
    >
      {/* the deeper shadow of a note lifted off the wall (hover) */}
      <span
        data-why="lift"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 -bottom-3 h-10 rounded-[50%] bg-[rgb(61_41_20/0.28)] opacity-0 blur-xl"
      />
      <Note data-why="note" color={reason.color} rotate={reason.rotate} className="min-h-[200px] overflow-hidden px-6 pt-[27px] pb-8 sm:px-[26px] lg:h-[200px]">
        <h3 data-why="title" className="relative w-fit text-[23px] leading-7 font-semibold tracking-[-0.3px] text-ink-warm">
          {titleCase(reason.title)}
          {/* a highlighter stroke swept under the title (hover) */}
          <span
            data-why="mark"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-1 bottom-0.5 -z-10 h-[11px] origin-left -rotate-1 rounded-[3px] bg-[rgb(226_80_56/0.3)] opacity-0"
          />
        </h3>
        <p data-why="text" className="mt-[13px] font-inter text-[15.5px] leading-[23.5px] text-stone">{reason.text}</p>
        {/* a soft light that follows the mouse */}
        <span
          data-why="sheen"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,30%),rgb(255_255_255/0.6),rgb(255_255_255/0)_60%)] opacity-0 mix-blend-soft-light"
        />
        {/* the bottom corner, peeled up on hover */}
        <span
          data-why="curl"
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 size-11 origin-bottom-right rounded-tl-[6px] opacity-0 bg-[linear-gradient(315deg,var(--color-paper-wall)_0_50%,rgb(61_41_20/0.16)_50%,rgb(255_255_255/0.7)_100%)] shadow-[-2px_-2px_4px_rgb(61_41_20/0.08)]"
        />
      </Note>
      <Pin
        data-why="pin"
        color={reason.pin}
        className="top-[-4px] left-[calc(50%-7px)] lg:top-(--pin-y) lg:left-(--pin-x)"
        style={{ "--pin-x": `${reason.pinAt.x}px`, "--pin-y": `${reason.pinAt.y}px` } as CSSProperties}
      />
    </li>
  );
}

export default WhyChooseUsSection;
