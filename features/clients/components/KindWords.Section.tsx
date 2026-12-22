import Container from "@/components/ui/Container";
import { PaperWall, Pin } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { kindWords } from "../constants/clients.constants";
import KindWordsReveal from "./KindWords.Reveal";

/**
 * 04 · Kind words (Figma 316:1145): three testimonials on index cards, each
 * pinned at the top and a little askew: a red quote mark, the words, a rule,
 * then who said it and their role, typed. Animated by KindWords.Reveal: the
 * cards are dealt out of one deck and pinned up; on hover each swings on its pin.
 * On tablets (two columns) a last card left on its own row takes the full width.
 */
function KindWordsSection() {
  const { eyebrow, headline, testimonials, pin } = kindWords;

  return (
    <KindWordsReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-[calc(635px*var(--hs))] lg:pt-[94px] lg:pb-[100px]`}>
        <Eyebrow data-kind="label">{eyebrow}</Eyebrow>
        <SectionHeading data-kind="heading" headline={headline} />

        <ul className="mt-14 grid items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-[66px] lg:grid-cols-[repeat(3,calc(396px*var(--hs)))] lg:justify-between lg:gap-y-0">
          {testimonials.map((item) => (
            <li key={item.name} data-kind="item" className="relative wide-zoom md:max-lg:odd:last:col-span-2 lg:w-[396px]">
              <div data-kind="card" className="group relative">
                <figure
                  className="relative rounded-[4px] bg-index-card px-7 pt-[70px] pb-[17px] shadow-[0_10px_24px_rgb(61_41_20/0.13)] transition-shadow duration-300 pointer-fine:group-hover:shadow-[0_22px_38px_rgb(61_41_20/0.22)]"
                  style={{ rotate: `${item.rotate}deg` }}
                >
                  <span data-kind="mark" aria-hidden="true" className="absolute top-1.5 left-6 text-[64px] leading-[78px] font-bold text-brand-red">
                    “
                  </span>
                  <blockquote data-kind="quote" className="font-inter text-[15.5px] leading-[24.5px] text-stone">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-5 border-t border-[#e2d6c3] pt-[15px]">
                    <p data-kind="name" className="text-lg leading-[22px] font-bold text-ink-warm">
                      {item.name}
                    </p>
                    <p className="mt-1 font-typewriter text-xs leading-[13.5px] font-bold tracking-[1px] text-terracotta-deep uppercase">{item.role}</p>
                  </figcaption>
                </figure>
                <Pin data-kind="pin" color={pin} className="-top-px left-[calc(50%-7px)]" />
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </KindWordsReveal>
  );
}

export default KindWordsSection;
