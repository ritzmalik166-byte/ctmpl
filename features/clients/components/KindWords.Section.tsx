import Container from "@/components/ui/Container";
import { PaperWall, Pin } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { kindWords } from "../constants/clients.constants";

/**
 * 04 · Kind words (Figma 316:1145): three testimonials on index cards, each
 * pinned at the top and a little askew: a red quote mark, the words, a rule,
 * then who said it and their role, typed.
 */
function KindWordsSection() {
  const { eyebrow, headline, testimonials, pin } = kindWords;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-[635px] lg:pt-[94px] lg:pb-[100px]`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading headline={headline} />

        <ul className="mt-14 grid items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-[66px] lg:grid-cols-[396px_396px_396px] lg:justify-between lg:gap-y-0">
          {testimonials.map((item) => (
            <li key={item.name} className="relative">
              <figure
                className="relative rounded-[4px] bg-index-card px-7 pt-[70px] pb-[17px] shadow-[0_10px_24px_rgb(61_41_20/0.13)]"
                style={{ rotate: `${item.rotate}deg` }}
              >
                <span aria-hidden="true" className="absolute top-1.5 left-6 text-[64px] leading-[78px] font-bold text-brand-red">
                  “
                </span>
                <blockquote className="font-inter text-[15.5px] leading-[24.5px] text-stone">{item.quote}</blockquote>
                <figcaption className="mt-5 border-t border-[#e2d6c3] pt-[15px]">
                  <p className="text-lg leading-[22px] font-bold text-ink-warm">{item.name}</p>
                  <p className="mt-1 font-typewriter text-xs leading-[13.5px] font-bold tracking-[1px] text-terracotta-deep uppercase">{item.role}</p>
                </figcaption>
              </figure>
              <Pin color={pin} className="-top-px left-[calc(50%-7px)]" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default KindWordsSection;
