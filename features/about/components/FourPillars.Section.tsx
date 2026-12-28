import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { pillarsContent } from "../constants/about.constants";
import { Note, PaperWall, Tape } from "./Paper";
import { Eyebrow, SectionHeading } from "./SectionIntro";

/**
 * The ruled lines of an index card, in px from the top of its text: the red header rule above it,
 * then one blue writing line under each line of text (same pitch as the text's line height, a few px
 * below its baseline), carrying on down to the card's foot, which cuts off the spare ones.
 */
const HEADER_RULE = -20;
const LINE_HEIGHT = 26;
const WRITING_LINES = Array.from({ length: 16 }, (_, i) => i * LINE_HEIGHT + 23);

/** 06 · Four pillars: four taped-up index cards (Figma 286:165). */
function FourPillarsSection() {
  const { eyebrow, headline, pillars } = pillarsContent;

  return (
    <AboutReveal kind="pillars" id="why-clients-stay" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:pt-[94px] lg:min-h-[calc(700px*var(--hs))] lg:pb-24`}>
        <Eyebrow data-head="label">{eyebrow}</Eyebrow>
        <SectionHeading data-head="heading" headline={headline} className="lg:whitespace-nowrap" />

        <ul className="mt-14 grid items-stretch gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-[66px] lg:grid-cols-4">
          {pillars.map((pillar) => (
            <li data-ab="pillar" key={pillar.number} className={`relative wide-zoom ${pillar.offset}`}>
              <Note data-ab-hover="" color="card" rotate={pillar.rotate} className="h-full overflow-hidden px-6 sm:min-h-[330px] pt-[22px] pb-8">
                <p data-ab="text" className="relative font-typewriter text-[15px] leading-[17px] font-bold tracking-[1px] text-terracotta-deep">
                  {pillar.number}
                </p>
                <h3 data-ab="text" className="relative mt-[3px] text-[19px] leading-[26px] font-bold tracking-[-0.2px] lg:whitespace-nowrap text-ink-warm">
                  {pillar.title}
                </h3>
                <div className="relative mt-7">
                  <span data-ab="rule" aria-hidden="true" className="absolute -inset-x-6 h-[1.5px] bg-[rgb(233_169_154/0.8)]" style={{ top: HEADER_RULE }} />
                  {WRITING_LINES.map((top) => (
                    <span data-ab="rule" key={top} aria-hidden="true" className="absolute -inset-x-6 h-px bg-[rgb(183_205_224/0.6)]" style={{ top }} />
                  ))}
                  <p data-ab="text" className="relative font-inter text-[15.5px] text-stone" style={{ lineHeight: `${LINE_HEIGHT}px` }}>
                    {pillar.text}
                  </p>
                </div>
              </Note>
              <Tape
                data-ab="tape"
                width={68}
                rotate={pillar.tape.rotate}
                style={{
                  left: `calc(50% - ${145.5 - pillar.tape.left}px)`,
                  top: pillar.tape.top,
                }}
              />
            </li>
          ))}
        </ul>
      </Container>
    </AboutReveal>
  );
}

export default FourPillarsSection;
