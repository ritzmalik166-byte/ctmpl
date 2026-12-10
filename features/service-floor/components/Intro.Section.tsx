import type { CSSProperties } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
import { Note, PaperWall, paperColors, Tape, TypedLabel } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import tagDot from "@/public/images/website/about/tag-dot.svg";
import { tagLook } from "../constants/paper";
import type { IntroProps } from "../types";

/**
 * 02 · Introduction (Figma 314:47): label, headline and an optional quote
 * card on the left (560 px); paragraphs and paper tags on the right (578 px).
 */
function IntroSection({ eyebrow, headline, quote, paragraphs, tags, height }: IntroProps) {
  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-12 pt-20 pb-24 lg:min-h-(--h) lg:grid-cols-[560px_578px] lg:justify-between lg:gap-x-12 lg:pt-[94px] lg:pb-[104px]`}
        style={{ "--h": height ? `${height}px` : undefined } as CSSProperties}
      >
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />

          {quote && (
            <div className="relative mt-12 lg:mt-[49.8px] lg:-ml-[1.2px]">
              <Note color="notepaper" rotate={1.2} className="px-6 pt-7 pb-[30px] sm:px-[34px]">
                <TypedLabel className="leading-[13.5px]">{quote.author}</TypedLabel>
                <p className="mt-[14.5px] font-instrument text-[28px] leading-8 font-bold text-marker-navy sm:text-[32px] sm:leading-9">
                  {quote.text}
                </p>
              </Note>
              <Tape width={80} rotate={2} className="top-[-14.4px] left-[calc(50%-50.7px)]" />
            </div>
          )}
        </div>

        <div className="lg:mt-6">
          {paragraphs.map((text, index) => (
            <BodyText key={index} className={index > 0 ? "mt-4" : undefined}>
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
                    className={cn("relative h-[42px] shrink-0 rounded-[6px] drop-shadow-tag", paperColors[look.color])}
                    style={{ width: tag.width, rotate: `${look.rotate}deg`, translate: `${look.x}px ${look.y}px` }}
                  >
                    <Image src={tagDot} alt="" width={8} height={8} className="absolute top-[17px] left-3 size-2" />
                    <span className="absolute top-[11px] left-7 font-inter text-sm leading-[17px] font-semibold whitespace-nowrap text-ink-warm">
                      {tag.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}

export default IntroSection;
