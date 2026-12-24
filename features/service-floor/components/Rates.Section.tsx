import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import type { RatesProps } from "../types";
import RatesReveal from "./Rates.Reveal";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/**
 * 05 · Advertising rates (Figma 314:126): headline, a rate-card button and a
 * pinned sticky note on the left; paragraphs on the right. On phones the
 * paragraphs come straight after the headline. The ink splat, the press
 * roller and the ink drops are hidden until Rates.Reveal plays them.
 */
function RatesSection({ eyebrow, headline, paragraphs, action, note, flushBottom = false }: RatesProps & { /** No bottom padding below lg (the newspaper page). */ flushBottom?: boolean }) {
  return (
    <RatesReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-8 pt-20 ${flushBottom ? "pb-0" : "pb-24"} lg:min-h-[calc(560px*var(--hs))] lg:grid-cols-[calc(560px*var(--hs))_calc(578px*var(--hs))] lg:grid-rows-[auto_1fr] lg:justify-between lg:gap-x-12 lg:gap-y-0 lg:pt-[94px] lg:pb-20`}
      >
        <div data-rates="head" className="relative isolate">
          {/* the red ink splat behind the stamped word (placed by the animation) */}
          <svg
            data-rates="splat"
            aria-hidden="true"
            viewBox="0 0 120 60"
            preserveAspectRatio="none"
            className="pointer-events-none invisible absolute -z-10 h-0 w-0 overflow-visible"
          >
            <path
              d="M12 30 C6 14 26 4 46 8 C60 0 84 2 96 12 C114 10 120 26 110 36 C118 50 96 58 80 52 C64 62 40 58 30 50 C12 56 2 42 12 30 Z"
              fill="rgb(199 95 60 / 0.16)"
            />
            <circle cx="114" cy="12" r="3" fill="rgb(199 95 60 / 0.2)" />
            <circle cx="6" cy="50" r="2.5" fill="rgb(199 95 60 / 0.2)" />
          </svg>
          <Eyebrow data-rates="label">{eyebrow}</Eyebrow>
          <SectionHeading data-rates="heading" headline={headline} type={FLOOR_H2_TYPE} />
        </div>

        <div className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-6">
          <div data-rates="copy">
            {paragraphs.map((text, index) => (
              <BodyText key={index} type={FLOOR_LEAD_TYPE} className={index > 0 ? "mt-4" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>
          {/* the press's ink roller, rolled down the paragraphs as they're printed */}
          <div
            data-rates="roller"
            aria-hidden="true"
            className="pointer-events-none invisible absolute -top-2.5 -right-3 -left-3 h-5 rounded-full bg-[linear-gradient(#4a5d78,#1f2b3d_45%,#30435c)] shadow-[0_4px_8px_rgb(31_43_61/0.35)]"
          >
            <span
              data-rates="roller-grain"
              className="absolute inset-0 rounded-full bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.1)_0_2px,transparent_2px_6px)]"
            />
            <span className="absolute inset-y-[-3px] -left-2 w-3 rounded-sm bg-[#c9a472]" />
            <span className="absolute inset-y-[-3px] -right-2 w-3 rounded-sm bg-[#c9a472]" />
          </div>
        </div>

        <div className="lg:mt-9">
          <ButtonLink data-rates="action" href={action.href} title={action.label} variant="gradient" className="max-sm:w-full sm:w-[219.4px]">
            {action.label}
          </ButtonLink>

          <div data-rates="note-wrap" className="relative mt-12 max-w-[360px] wide-zoom max-lg:mx-auto lg:mt-[47.8px] lg:ml-[55.6px]">
            <Note data-rates="note" color="yellow" rotate={2.5} className="min-h-[102px] p-[22px]">
              <p data-rates="note-text" className="font-instrument text-[26px] leading-[29px] font-bold text-marker-navy">{note}</p>
            </Note>
            <Pin color="terracotta" className="-top-[8.8px] left-[calc(50%-4.6px)]" />
            {/* drops of printing ink, dripping from the note */}
            {[28, 46, 70].map((left) => (
              <span
                key={left}
                data-rates="drop"
                aria-hidden="true"
                className="pointer-events-none invisible absolute top-[calc(100%-6px)] size-2 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-marker-navy"
                style={{ left: `${left}%` }}
              />
            ))}
          </div>
        </div>
      </Container>
    </RatesReveal>
  );
}

export default RatesSection;
