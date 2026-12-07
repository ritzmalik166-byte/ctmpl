import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import { DESKTOP_FIT } from "../constants/service.layout";
import { reasonsContent, type Reason } from "../constants/service.constants";

/** 04 · Why choose our services: five more reasons, on sticky notes pinned to the wall (Figma 292:532). */
function WhyChooseUsSection() {
  const { eyebrow, headline, intro, reasons } = reasonsContent;

  return (
    <section id="why-choose-us" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:h-[882px] lg:pt-[94px] lg:pb-0`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:max-w-[620px]">
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} />
          </div>
          <BodyText className="lg:mt-[46px] lg:mr-[18.5px] lg:w-[520px] lg:shrink-0">{intro}</BodyText>
        </div>

        {/* three 396 px notes to a row on desktop, each pinned where Figma has it */}
        <ul className="mt-14 grid justify-items-center gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-0 lg:block">
          {reasons.map((reason) => (
            <ReasonSticky key={reason.title} reason={reason} />
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** One reason: a heading and a line or two, on a tilted sticky note. */
function ReasonSticky({ reason }: { reason: Reason }) {
  return (
    <li className={cn("relative w-full max-w-[396px] lg:absolute lg:w-[396px]", reason.position)}>
      <Note color={reason.color} rotate={reason.rotate} className="min-h-[200px] px-6 pt-[27px] pb-8 sm:px-[26px] lg:h-[200px]">
        <h3 className="text-[23px] leading-7 font-semibold tracking-[-0.3px] text-ink-warm">{reason.title}</h3>
        <p className="mt-[13px] font-inter text-[15.5px] leading-[23.5px] text-stone">{reason.text}</p>
      </Note>
      <Pin
        color={reason.pin}
        className="top-[-4px] left-[calc(50%-7px)] lg:top-(--pin-y) lg:left-(--pin-x)"
        style={{ "--pin-x": `${reason.pinAt.x}px`, "--pin-y": `${reason.pinAt.y}px` } as CSSProperties}
      />
    </li>
  );
}

export default WhyChooseUsSection;
