import Image from "next/image";
import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { versatilityContent } from "../constants/about.constants";
import { PaperWall, paperColors, QuoteCard, TypedLabel } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";
import tagDot from "@/public/images/website/about/tag-dot.svg";

/** 07 · Creative versatility: one creative partner for every brand communication need, as a heap of paper tags (Figma 286:219). */
function CreativeVersatilitySection() {
  const { eyebrow, headline, quote, paragraphs, tagsLabel, tags, closing } = versatilityContent;

  return (
    <AboutReveal kind="versatility" id="creative-versatility" className="relative overflow-clip bg-paper-wall">
      <PaperWall tint="blue" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-14 pt-20 pb-20 lg:grid-cols-[minmax(0,calc(560px*var(--hs)))_minmax(0,calc(578px*var(--hs)))] lg:justify-between lg:gap-x-12 lg:pt-[94px] lg:min-h-[calc(860px*var(--hs))] lg:pb-24`}
      >
        {/* from lg the heading and quote stay pinned below the header while the longer right column scrolls past (as in How we grew); overflow-clip, not hidden, so sticky works */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          <QuoteCard
            data-ab="quote"
            data-ab-hover=""
            label={quote.label}
            quote={quote.quote}
            english={quote.text}
            rotate={1}
            tapeRotate={2}
            className="mt-12 w-full lg:mt-[48.9px] lg:-ml-[1.75px]"
          />
        </div>

        <div className="lg:mt-6">
          {paragraphs.map((text, index) => (
            <BodyText data-ab="body" key={index} className={index > 0 ? "mt-4" : undefined}>
              {text}
            </BodyText>
          ))}

          <TypedLabel data-ab="tags-label" className="mt-[30px] text-[13px] leading-[14.5px]">
            {tagsLabel}
          </TypedLabel>
          <ul className="mt-[13.5px] flex flex-wrap gap-x-3 gap-y-4 wide-zoom lg:relative lg:block lg:h-[284px]">
            {tags.map((tag) => (
              <li
                data-ab="tag"
                data-ab-hover=""
                key={tag.label}
                className={cn("relative h-[42px] shrink-0 rounded-[6px] drop-shadow-tag lg:absolute", paperColors[tag.color], tag.position)}
                style={{ width: tag.width, rotate: `${tag.rotate}deg` }}
              >
                <Image src={tagDot} alt="Punched tag dot, our creative versatility" title="Punched tag dot, our creative versatility" aria-hidden="true" width={8} height={8} className="absolute top-[17px] left-3 size-2" />
                <span className="absolute top-[11px] left-7 font-inter text-sm leading-[17px] font-semibold whitespace-nowrap text-ink-warm">{tag.label}</span>
              </li>
            ))}
          </ul>

          <p
            data-ab="closing"
            className="mt-8 font-instrument text-2xl leading-[29px] font-bold tracking-[-0.2px] text-marker-navy sm:text-[27px] sm:leading-[31px] lg:mt-7"
          >
            {closing}
          </p>
        </div>
      </Container>
    </AboutReveal>
  );
}

export default CreativeVersatilitySection;
