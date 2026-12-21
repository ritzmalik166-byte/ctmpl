import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { bestOrNothingContent } from "../constants/about.constants";
import { PaperWall } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";
import ScaledStage from "./ScaledStage";
import CaseFile from "./BestOrNothing.CaseFile";
import Neha from "./BestOrNothing.Neha";

/** 08 · Best or nothing: the TVC remade at our own cost, told as a case file (Figma 286:272). */
function BestOrNothingSection() {
  const { eyebrow, headline, paragraphs, closing } = bestOrNothingContent;

  return (
    <AboutReveal kind="best" id="best-or-nothing" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-16 lg:pt-[94px] lg:min-h-[calc(860px*var(--hs))] lg:pb-24`}>
        <div className="max-w-[640px] lg:w-[calc(520px*var(--hs))] lg:max-w-none">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          {paragraphs.map((text, index) => (
            <BodyText data-ab="body" key={index} className={index > 0 ? "mt-4" : "mt-6"}>
              {text}
            </BodyText>
          ))}
          <p
            data-ab="body"
            className="mt-4 font-inter text-base leading-[26px] font-medium tracking-[-0.2px] text-ink-warm sm:text-lg sm:leading-[28.5px] lg:mt-[16.5px]"
          >
            {closing}
          </p>
        </div>

        {/* phones: the case file alone */}
        <div data-ab-group="file" className="mx-auto mt-12 max-w-[616px] md:hidden">
          <ScaledStage width={616} height={430}>
            <CaseFile />
          </ScaledStage>
        </div>

        {/* tablets up: the case file with Neha beside it (870 × 630, from x 650 / y 200 on desktop) */}
        <div
          data-ab-group="file"
          className="mx-auto mt-12 hidden max-w-[870px] md:block lg:absolute lg:top-[calc(200px*var(--hs))] lg:left-[calc(548px*var(--hs))] lg:mt-0 lg:w-[690px] xl:w-[min(calc(870px*var(--hs)),60.4167vw)] lg:max-w-none"
        >
          <ScaledStage width={870} height={630}>
            <CaseFile />
            <Neha className="top-[70px] left-[500px]" />
          </ScaledStage>
        </div>
      </Container>
    </AboutReveal>
  );
}

export default BestOrNothingSection;
