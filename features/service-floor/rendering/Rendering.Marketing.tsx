import Container from "@/components/ui/Container";
import { Pin, PaperWall, paperColors } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { tagLook } from "../constants/paper";
import RenderingPicture from "./Rendering.Picture";
import { MarketingReveal } from "./Rendering.Reveal";
import type { RenderingMarketingProps } from "./types";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/**
 * 05 · Real estate marketing on the 3D rendering floor (Figma CTM Radio file, 3:168); motion in Rendering.Reveal:
 * label, headline (580 px) and two paragraphs (560 px) on the left; a pinned
 * polaroid (476 × 517, tilted 2°, its box at x 800, y 78) on the right; then a
 * heading and six numbered use cards (193 × 123, 16 px apart) across the column.
 * Below lg the polaroid drops under the copy and the uses fold to 3, then 2, columns.
 */
function RenderingMarketing({ eyebrow, headline, paragraphs, polaroid, usesHeading, uses }: RenderingMarketingProps) {
  return (
    <MarketingReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-[calc(948px*var(--hs))] lg:pt-[94px] lg:pb-[100px]`}>
        <div className="flex flex-col gap-16 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <div className="lg:w-[calc(580px*var(--hs))]">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
            <div className="mt-7 lg:max-w-[calc(560px*var(--hs))]">
              {paragraphs.map((text, index) => (
                <BodyText key={index} data-svc="para" type={FLOOR_LEAD_TYPE} className={index > 0 ? "mt-4" : undefined}>
                  {text}
                </BodyText>
              ))}
            </div>
          </div>

          {/* the polaroid's tilted box is 494 × 533, 44 px in from the column's right edge */}
          <div data-render-slot className="relative mx-auto w-full max-w-[476px] shrink-0 wide-zoom lg:mx-0 lg:-mt-4 lg:mr-[44px] lg:w-[476px]">
            <figure data-svc="polaroid" className={cn("relative rotate-2 rounded-[4px] p-[18px] pb-0 drop-shadow-note", paperColors.card)}>
              <RenderingPicture illustration={polaroid} sizes="(min-width: 1024px) 440px, 100vw" className="aspect-square w-full" />
              <figcaption data-svc="caption" className="flex h-[59px] items-center justify-center text-center text-2xl leading-[30px] font-bold text-marker-navy">
                {polaroid.caption}
              </figcaption>
            </figure>
            <Pin data-svc="pin" color="red" className="-top-1 left-[calc(50%-7px)]" />
          </div>
        </div>

        <h3 data-svc="uses-heading" className="mt-16 text-[28px] leading-[43px] font-bold tracking-[-0.3px] text-ink-soft lg:mt-[54px]">{usesHeading}</h3>
        <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-[17px] lg:grid-cols-6 lg:gap-4">
          {uses.map((use, index) => (
            <li
              key={use}
              data-svc="use"
              className={cn("min-h-[123px] rounded-[4px] px-[18px] pt-7 pb-5 drop-shadow-note", paperColors[tagLook(index).color])}
            >
              <p className="font-inter text-[13px] leading-[15px] font-bold tracking-[1px] text-terracotta-deep">{String(index + 1).padStart(2, "0")}</p>
              <p className="mt-3 text-[17px] leading-[23px] font-bold text-ink-warm">{use}</p>
            </li>
          ))}
        </ol>
      </Container>
    </MarketingReveal>
  );
}

export default RenderingMarketing;
