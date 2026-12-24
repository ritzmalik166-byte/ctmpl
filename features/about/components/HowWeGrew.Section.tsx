import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import ButtonLink from "@/components/ui/ButtonLink";
import { howWeGrewContent } from "../constants/about.constants";
import { Note, PaperWall, Pin, QuoteCard } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 04 · How we grew: conventional plus digital, beside Azim Premji's words (Figma 286:104). */
function HowWeGrewSection() {
  const { eyebrow, headline, paragraphs, quote, note, action } = howWeGrewContent;

  return (
    <AboutReveal kind="grew" id="how-we-grew" className="relative overflow-clip bg-paper-wall">
      <PaperWall tint="peach" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-14 pt-20 pb-20 lg:pt-[104px] lg:min-h-[calc(780px*var(--hs))] lg:grid-cols-[calc(540px*var(--hs))_calc(606px*var(--hs))] lg:items-start lg:gap-x-[calc(78px*var(--hs))] lg:pb-24`}
      >
        <div className="lg:col-start-2 lg:row-start-1">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          {paragraphs.map((text, index) => (
            <BodyText data-ab="body" key={index} className={index > 0 ? "mt-4" : "mt-6"}>
              {text}
            </BodyText>
          ))}
          <div data-ab="cta" className="mt-8">
            <ButtonLink href={action.href} title={action.label} variant="gradient" style={{ "--w": `${action.width}px` } as CSSProperties} className="max-sm:w-full sm:w-(--w)">
              {action.label}
            </ButtonLink>
          </div>
        </div>

        <div className="flex flex-col items-center lg:sticky lg:top-28 lg:col-start-1 lg:row-start-1 lg:block">
          <QuoteCard
            data-ab="quote"
            data-ab-hover=""
            {...quote}
            rotate={1.5}
            tapeRotate={2}
            className="w-full max-w-[540px] md:max-lg:max-w-none lg:mt-[23px] lg:-ml-[3.3px] lg:h-[calc(280px*var(--hs))] lg:max-w-none"
          />

          {/* the pink note: 400px on phones and desktop, the full width on tablets */}
          <div data-ab-drift="24" className="relative mt-14 w-full max-w-[400px] wide-zoom md:max-lg:max-w-none lg:mt-[84.2px] lg:ml-[71.6px]">
            <Note data-ab="note" data-ab-hover="" color="pink" rotate={-2.5} className="min-h-[150px] px-6 pt-[26px] pb-6">
              <p className="font-instrument text-[28px] leading-[31px] font-bold text-marker-navy">{note}</p>
            </Note>
            <Pin data-ab="pin" color="terracotta" className="left-[calc(50%-10px)] top-[7.8px]" />
          </div>
        </div>
      </Container>
    </AboutReveal>
  );
}

export default HowWeGrewSection;
