import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { pillarsContent } from "../constants/about.constants";
import { Note, PaperWall, Tape } from "./Paper";
import { Eyebrow, SectionHeading } from "./SectionIntro";

/** The ruled lines of an index card: the red header rule, then the blue writing lines (px from its top). */
const HEADER_RULE = 76;
const WRITING_LINES = [92, 126, 160, 194, 228];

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
                <span data-ab="rule" aria-hidden="true" className="absolute inset-x-0 h-[1.5px] bg-[rgb(233_169_154/0.8)]" style={{ top: HEADER_RULE }} />
                {WRITING_LINES.map((top) => (
                  <span data-ab="rule" key={top} aria-hidden="true" className="absolute inset-x-0 h-px bg-[rgb(183_205_224/0.6)]" style={{ top }} />
                ))}
                <p data-ab="text" className="relative font-typewriter text-[15px] leading-[17px] font-bold tracking-[1px] text-terracotta-deep">
                  {pillar.number}
                </p>
                <h3 data-ab="text" className="relative mt-[3px] text-[19px] leading-[26px] font-bold tracking-[-0.2px] lg:whitespace-nowrap text-ink-warm">
                  {pillar.title}
                </h3>
                <p data-ab="text" className="relative mt-7 font-inter text-[15.5px] leading-6 text-stone">
                  {pillar.text}
                </p>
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
