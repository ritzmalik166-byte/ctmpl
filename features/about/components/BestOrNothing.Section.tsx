import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { bestOrNothingContent } from "../constants/about.constants";
import { PaperWall } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";
import CaseFile from "./BestOrNothing.CaseFile";

/** 08 · Best or nothing: the TVC remade at our own cost, told as a case file in the home playground's case-file style. */
function BestOrNothingSection() {
  const { eyebrow, headline, paragraphs, closing } = bestOrNothingContent;

  return (
    <AboutReveal kind="best" id="best-or-nothing" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-16 lg:pt-[94px] lg:min-h-[calc(860px*var(--hs))] lg:pb-24`}>
        {/* the heading and story: 640px on phones, the full width on tablets, 520px beside the file from lg */}
        <div className="max-w-[640px] md:max-lg:max-w-none lg:w-[calc(520px*var(--hs))] lg:max-w-none">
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

        {/*
          The case file (in the home page's creative-playground case-file style). Fluid HTML, not a scaled picture: below
          lg it follows the copy; from lg it sits right of the copy (from x 548 / y 200, running to the screen's edge on wide pages).
        */}
        <div
          data-ab-group="file"
          className="mx-auto mt-12 max-w-[760px] lg:absolute lg:top-[calc(200px*var(--hs))] lg:left-[calc(548px*var(--hs))] lg:mt-0 lg:w-[650px] lg:max-w-none xl:w-[min(calc(780px*var(--hs)),54vw)]"
        >
          <CaseFile className="w-full" />
        </div>
      </Container>
    </AboutReveal>
  );
}

export default BestOrNothingSection;
