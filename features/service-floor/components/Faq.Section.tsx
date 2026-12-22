import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import type { FaqProps } from "../types";
import FaqList from "./Faq.List";
import FaqReveal from "./Faq.Reveal";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/** Paper question marks on the wall behind the headline (desktop): size, place and tilt. */
const MARKS = [
  { size: 220, left: 250, top: 250, rotate: 12, tone: "text-brand-red/10" },
  { size: 120, left: 40, top: 330, rotate: -14, tone: "text-terracotta-deep/15" },
  { size: 76, left: 380, top: 470, rotate: 8, tone: "text-ink-warm/10" },
] as const;

/** FAQ (Figma 314:2368): headline and a line of help on the left (460 px), the questions on the right (718 px). */
function FaqSection({ eyebrow = "Frequently asked questions", headline, intro, items, height }: FaqProps) {
  return (
    <FaqReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-12 pt-20 pb-24 lg:min-h-(--h) lg:grid-cols-[calc(460px*var(--hs))_calc(718px*var(--hs))] lg:justify-between lg:gap-x-12 lg:pt-[94px] lg:pb-[104px]`}
        style={{ "--h": height ? `calc(${height}px * var(--hs))` : undefined } as CSSProperties}
      >
        <div data-faq="left" className="relative">
          {MARKS.map((mark, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="pointer-events-none absolute hidden select-none lg:block"
              style={{ left: mark.left, top: mark.top }}
            >
              <span
                data-faq="mark"
                className={`block font-instrument leading-none font-bold drop-shadow-[2px_3px_0_rgb(61_41_20/0.06)] ${mark.tone}`}
                style={{ fontSize: mark.size, rotate: `${mark.rotate}deg` }}
              >
                ?
              </span>
            </span>
          ))}
          <div className="relative">
            <Eyebrow data-faq="label">{eyebrow}</Eyebrow>
            <SectionHeading data-faq="heading" headline={headline} type={FLOOR_H2_TYPE} />
            {intro && (
              <BodyText data-faq="intro" type={FLOOR_LEAD_TYPE} className="mt-[22px] max-w-[calc(420px*var(--hs))]">
                {intro}
              </BodyText>
            )}
          </div>
        </div>

        <FaqList items={items} className="lg:mt-4" />
      </Container>
    </FaqReveal>
  );
}

export default FaqSection;
