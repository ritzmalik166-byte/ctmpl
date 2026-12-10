import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { DESKTOP_FIT } from "../constants/about.layout";
import ButtonLink from "@/components/ui/ButtonLink";
import { howWeGrewContent } from "../constants/about.constants";
import { Note, PaperWall, Pin, QuoteCard } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 04 · How we grew: conventional plus digital, beside Azim Premji's words (Figma 286:104). */
function HowWeGrewSection() {
  const { eyebrow, headline, paragraphs, quote, note, action } = howWeGrewContent;

  return (
    <section id="how-we-grew" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative grid gap-y-14 pt-20 pb-20 lg:pt-[104px] lg:min-h-[780px] lg:grid-cols-[540px_606px] lg:items-start lg:gap-x-[78px] lg:pb-24`}>
        <div className="lg:col-start-2 lg:row-start-1">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          {paragraphs.map((text, index) => (
            <BodyText key={index} className={index > 0 ? "mt-4" : "mt-6"}>
              {text}
            </BodyText>
          ))}
          <ButtonLink href={action.href} variant="gradient" style={{ "--w": `${action.width}px` } as CSSProperties} className="mt-8 max-sm:w-full sm:w-(--w)">
            {action.label}
          </ButtonLink>
        </div>

        <div className="flex flex-col items-center lg:col-start-1 lg:row-start-1 lg:block">
          <QuoteCard {...quote} rotate={1.5} tapeRotate={2} className="w-full max-w-[540px] lg:mt-[23px] lg:-ml-[3.3px] lg:h-[280px]" />

          <div className="relative mt-14 w-full max-w-[400px] lg:mt-[84.2px] lg:ml-[71.6px]">
            <Note color="pink" rotate={-2.5} className="min-h-[150px] px-6 pt-[26px] pb-6">
              <p className="font-instrument text-[28px] leading-[31px] font-bold text-marker-navy">{note}</p>
            </Note>
            <Pin color="terracotta" className="left-[calc(50%-10px)] top-[7.8px]" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HowWeGrewSection;
