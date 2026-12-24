import type { CSSProperties } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
import { Note, PaperWall, paperColors, Tape, TypedLabel } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import tagDot from "@/public/images/website/about/tag-dot.svg";
import { tagLook } from "../constants/paper";
import IntroReveal from "./Intro.Reveal";
import type { IntroProps } from "../types";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/**
 * 02 · Introduction (Figma 314:47): label, headline and an optional quote
 * card on the left (560 px); paragraphs and paper tags on the right (578 px).
 */
function IntroSection({ eyebrow, headline, quote, paragraphs, tags, height }: IntroProps) {
  return (
    <IntroReveal className="relative overflow-clip bg-paper-wall">
      <PaperWall tint="cream" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-12 pt-20 pb-24 lg:min-h-(--h) lg:grid-cols-[calc(560px*var(--hs))_calc(578px*var(--hs))] lg:justify-between lg:gap-x-12 lg:pt-[94px] lg:pb-[104px]`}
        style={{ "--h": height ? `calc(${height}px * var(--hs))` : undefined } as CSSProperties}
      >
        {/* when the right column runs longer, the heading stays in view (below the header) until it has scrolled past */}
        <div data-intro="left" className="lg:sticky lg:top-[120px] lg:self-start">
          <Eyebrow data-intro="label">{eyebrow}</Eyebrow>
          <SectionHeading data-intro="heading" headline={headline} type={FLOOR_H2_TYPE} />

          {quote && (
            <div className="relative mt-12 lg:mt-[49.8px] lg:-ml-[1.2px]">
              <Note data-intro="card" color="notepaper" rotate={1.2} className="px-6 pt-7 pb-[30px] sm:px-[34px]">
                <TypedLabel data-intro="author" className="leading-[13.5px]">
                  {quote.author}
                </TypedLabel>
                <p data-intro="quote" className="mt-[14.5px] font-instrument text-[28px] leading-8 font-bold text-marker-navy sm:text-[32px] sm:leading-9">
                  {quote.text}
                </p>
              </Note>
              <Tape data-intro="tape" width={80} rotate={2} className="top-[-14.4px] left-[calc(50%-50.7px)]" />
            </div>
          )}
        </div>

        <div data-intro="right" className="lg:mt-6">
          {paragraphs.map((text, index) => (
            <BodyText key={index} data-intro="paragraph" type={FLOOR_LEAD_TYPE} className={index > 0 ? "mt-4" : undefined}>
              {text}
            </BodyText>
          ))}

          {tags && tags.length > 0 && (
            <ul className="mt-[32.5px] flex flex-wrap gap-x-3 gap-y-[13px]">
              {tags.map((tag, index) => {
                const look = tagLook(index);
                return (
                  <li
                    key={tag.label}
                    data-intro="tag"
                    className={cn(
                      "relative flex h-[42px] shrink-0 cursor-default items-center rounded-[6px] pr-4 pl-7 drop-shadow-tag wide-zoom",
                      // hover: the tag is lifted off the wall and straightened
                      "[rotate:var(--r)] [translate:var(--x)_var(--y)] transition-[rotate,translate,scale] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]",
                      "hover:[rotate:0deg] hover:[translate:var(--x)_calc(var(--y)-5px)] hover:scale-[1.06]",
                      paperColors[look.color],
                    )}
                    style={
                      { "--r": `${look.rotate}deg`, "--x": `${look.x}px`, "--y": `${look.y}px` } as CSSProperties
                    }
                  >
                    <Image src={tagDot} alt="Punched tag dot on the service introduction" title="Punched tag dot on the service introduction" aria-hidden="true" width={8} height={8} className="absolute top-[17px] left-3 size-2" />
                    <span className="font-inter text-sm leading-[17px] font-semibold whitespace-nowrap text-ink-warm">
                      {tag.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Container>
    </IntroReveal>
  );
}

export default IntroSection;
