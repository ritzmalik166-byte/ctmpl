import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import type { Headline } from "../types";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/**
 * A section's opening: the paper-plane label and headline on the left, and
 * an optional lead paragraph on the right (Figma: headline box 620 px, or
 * 1000 px when there is no lead; lead 538 px at the column's right, 44 px
 * below the label). The `data-head` marks are for the sections' entrances
 * (see animations/header.ts).
 */
function SectionHeader({ eyebrow, headline, lead }: { eyebrow: string; headline: Headline; lead?: string }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
      <div className={lead ? "lg:w-[calc(620px*var(--hs))]" : "lg:max-w-[calc(1000px*var(--hs))]"}>
        <Eyebrow data-head="label">{eyebrow}</Eyebrow>
        <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
      </div>
      {lead && <BodyText data-head="lead" type={FLOOR_LEAD_TYPE} className="lg:mt-11 lg:w-[calc(538px*var(--hs))] lg:shrink-0">{lead}</BodyText>}
    </div>
  );
}

export default SectionHeader;
