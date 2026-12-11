import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import type { Headline } from "../types";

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
      <div className={lead ? "lg:w-[620px]" : "lg:max-w-[1000px]"}>
        <Eyebrow data-head="label">{eyebrow}</Eyebrow>
        <SectionHeading data-head="heading" headline={headline} />
      </div>
      {lead && <BodyText data-head="lead" className="lg:mt-11 lg:w-[538px] lg:shrink-0">{lead}</BodyText>}
    </div>
  );
}

export default SectionHeader;
