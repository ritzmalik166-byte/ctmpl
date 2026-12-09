import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import type { FaqProps } from "../types";
import FaqList from "./Faq.List";

/** FAQ (Figma 314:2368): headline and a line of help on the left (460 px), the questions on the right (718 px). */
function FaqSection({ eyebrow = "Frequently asked questions", headline, intro, items, height }: FaqProps) {
  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container
        className={`${DESKTOP_FIT} relative grid gap-y-12 pt-20 pb-24 lg:min-h-(--h) lg:grid-cols-[460px_718px] lg:justify-between lg:gap-x-12 lg:pt-[94px] lg:pb-[104px]`}
        style={{ "--h": height ? `${height}px` : undefined } as CSSProperties}
      >
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          {intro && <BodyText className="mt-[22px] max-w-[420px]">{intro}</BodyText>}
        </div>

        <FaqList items={items} className="lg:mt-4" />
      </Container>
    </section>
  );
}

export default FaqSection;
