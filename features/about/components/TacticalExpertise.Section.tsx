import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { tacticalContent } from "../constants/about.constants";
import { Note, PaperWall, Pin, QuoteCard, Tape, TypedLabel } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 05 · Tactical expertise: our belief in continuous improvement and the three working principles (Figma 286:127). */
function TacticalExpertiseSection() {
  const { eyebrow, headline, paragraphs, belief, stepsLabel, steps, lines } = tacticalContent;

  return (
    <AboutReveal kind="tactical" id="tactical-expertise" className="relative overflow-hidden bg-paper-wall">
      {/* the wall stops 24 px short of the section's foot (Figma) */}
      <PaperWall tint="none" className="lg:bottom-6" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[104px] lg:pb-28`}>
        <div className="grid gap-y-12 lg:grid-cols-[minmax(0,calc(560px*var(--hs)))_minmax(0,calc(578px*var(--hs)))] lg:justify-between lg:gap-x-12">
          <div>
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} />

            {/* the belief card, its tape stuck on straight across the tilted card (the full width on tablets) */}
            <div className="relative mt-12 w-full max-w-[560px] md:max-lg:max-w-none lg:max-w-[calc(560px*var(--hs))] lg:mt-[50.9px] lg:-ml-[1.8px]">
              <Note data-ab="belief" data-ab-hover="" color="notepaper" rotate={1} className="px-6 pt-7 pb-[30px] sm:px-[30px]">
                <TypedLabel>{belief.label}</TypedLabel>
                <p className="mt-[16.4px] font-instrument text-[28px] leading-8 font-bold text-marker-navy sm:text-[32px] sm:leading-9">{belief.quote}</p>
                <p className="mt-3.5 font-inter text-[15px] leading-[23px] font-medium text-stone">{belief.text}</p>
              </Note>
              <Tape data-ab="tape" width={80} rotate={-3} className="-top-[17px] left-[calc(50%-49.2px)]" />
            </div>
          </div>

          <div className="lg:mt-3.5 lg:-mr-1.5">
            {paragraphs.map((text, index) => (
              <BodyText data-ab="body" key={index} className={index > 0 ? "mt-4" : undefined}>
                {text}
              </BodyText>
            ))}

            <TypedLabel data-ab="steps-label" className="mt-12 text-[13px] leading-[14.5px] lg:mt-10">
              {stepsLabel}
            </TypedLabel>
            <ol className="mt-8 flex flex-wrap justify-center gap-6 lg:flex-nowrap lg:justify-start lg:gap-0">
              {/* tablets: the three share the row's full width (182px each elsewhere), their pins centred */}
              {steps.map((step) => (
                <li
                  data-ab-group="step"
                  key={step.number}
                  className={`relative w-full max-w-[340px] shrink-0 sm:w-[182px] md:max-lg:w-[calc((100%-48px)/3)] md:max-lg:max-w-none wide-zoom ${step.offset}`}
                >
                  <Note data-ab="sticky" data-ab-hover="" color={step.color} rotate={step.rotate} className="h-full px-[18px] sm:min-h-[262px] pt-[18px] pb-5">
                    <p className="font-typewriter text-sm leading-normal font-bold tracking-[1px] text-terracotta-deep">{step.number}</p>
                    <h3 className="mt-2 text-xl leading-6 font-bold text-ink-warm">{step.title}</h3>
                    <p className="mt-2 font-inter text-[13.5px] leading-[19px] text-stone">{step.text}</p>
                  </Note>
                  <Pin data-ab="pin" color={step.pin} style={step.pinAt} className="md:max-lg:left-[calc(50%-7px)]!" />
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* the long card along the foot */}
        <QuoteCard data-ab="lines" {...lines} size="md" tapeRotate={2} className="relative z-10 mt-14 w-full lg:mt-16" />
      </Container>
    </AboutReveal>
  );
}

export default TacticalExpertiseSection;
