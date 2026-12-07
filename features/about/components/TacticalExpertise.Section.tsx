import Container from "@/components/ui/Container";
import { DESKTOP_FIT } from "../constants/about.layout";
import { tacticalContent } from "../constants/about.constants";
import { Note, PaperWall, Pin, QuoteCard, Tape, TypedLabel } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 05 · Tactical expertise: the rabbit and the tortoise, and the three steps of every upgrade (Figma 286:127). */
function TacticalExpertiseSection() {
  const { eyebrow, headline, paragraphs, fable, steps, lines } = tacticalContent;

  return (
    <section id="tactical-expertise" className="relative overflow-hidden bg-paper-wall">
      {/* the wall stops 24 px short of the section's foot (Figma) */}
      <PaperWall tint="none" className="lg:bottom-6" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[104px] lg:h-[924px] lg:pb-0`}>
        <div className="grid gap-y-12 lg:grid-cols-[minmax(0,560px)_minmax(0,578px)] lg:justify-between lg:gap-x-12">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} />

            {/* the fable card, its tape stuck on straight across the tilted card */}
            <div className="relative mt-12 w-full max-w-[560px] lg:mt-[50.9px] lg:-ml-[1.8px]">
              <Note color="notepaper" rotate={1} className="px-6 pt-7 pb-[30px] sm:px-[30px] lg:h-64">
                <TypedLabel>{fable.label}</TypedLabel>
                <p className="mt-[16.4px] font-caveat text-[28px] leading-8 font-bold text-marker-navy sm:text-[32px] sm:leading-9">{fable.moral}</p>
                <p className="mt-3.5 font-inter text-[15px] leading-[23px] font-medium text-stone">{fable.text}</p>
              </Note>
              <Tape width={80} rotate={-3} className="-top-[17px] left-[calc(50%-49.2px)]" />
            </div>
          </div>

          <div className="lg:mt-3.5 lg:-mr-1.5">
            <BodyText>{paragraphs[0]}</BodyText>
            <BodyText className="mt-4">{paragraphs[1]}</BodyText>

            <ol className="mt-12 flex flex-wrap justify-center gap-6 lg:mt-[38px] lg:flex-nowrap lg:justify-start lg:gap-0">
              {steps.map((step) => (
                <li key={step.number} className={`relative h-[200px] w-[182px] shrink-0 ${step.offset}`}>
                  <Note color={step.color} rotate={step.rotate} className="size-full">
                    <p className="absolute top-[18px] left-[18px] font-typewriter text-sm leading-normal font-bold tracking-[1px] text-terracotta-deep">
                      {step.number}
                    </p>
                    <h3 className="absolute top-11 left-[18px] w-[150px] text-[22px] leading-[26px] font-bold text-ink-warm">{step.title}</h3>
                    <p className="absolute top-20 left-[18px] w-[150px] font-caveat text-[22px] leading-[25px] font-bold text-marker-navy">{step.text}</p>
                  </Note>
                  <Pin color={step.pin} style={step.pinAt} />
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* the long card along the foot, laid over the notes' bottoms (y 654) */}
        <QuoteCard
          {...lines}
          size="md"
          tapeRotate={2}
          className="relative z-10 mt-14 w-full lg:absolute lg:inset-x-0 lg:top-[654px] lg:mt-0 lg:h-[180px]"
        />
      </Container>
    </section>
  );
}

export default TacticalExpertiseSection;
