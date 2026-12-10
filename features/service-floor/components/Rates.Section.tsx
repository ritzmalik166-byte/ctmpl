import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import type { RatesProps } from "../types";

/**
 * 05 · Advertising rates (Figma 314:126): headline, a rate-card button and a
 * pinned sticky note on the left; paragraphs on the right. On phones the
 * paragraphs come straight after the headline.
 */
function RatesSection({ eyebrow, headline, paragraphs, action, note }: RatesProps) {
  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-8 pt-20 pb-24 lg:h-[560px] lg:grid-cols-[560px_578px] lg:grid-rows-[auto_1fr] lg:justify-between lg:gap-x-12 lg:gap-y-0 lg:pt-[94px] lg:pb-0`}
      >
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-6">
          {paragraphs.map((text, index) => (
            <BodyText key={index} className={index > 0 ? "mt-4" : undefined}>
              {text}
            </BodyText>
          ))}
        </div>

        <div className="lg:mt-9">
          <ButtonLink href={action.href} variant="gradient" className="max-sm:w-full sm:w-[219.4px]">
            {action.label}
          </ButtonLink>

          <div className="relative mt-12 max-w-[360px] max-lg:mx-auto lg:mt-[47.8px] lg:ml-[55.6px]">
            <Note color="yellow" rotate={2.5} className="min-h-[102px] p-[22px]">
              <p className="font-instrument text-[26px] leading-[29px] font-bold text-marker-navy">{note}</p>
            </Note>
            <Pin color="terracotta" className="-top-[8.8px] left-[calc(50%-4.6px)]" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default RatesSection;
