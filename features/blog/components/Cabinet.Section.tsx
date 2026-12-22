import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cabinet } from "../constants/blog.constants";
import { BLOG_BODY, BLOG_H2 } from "../constants/blog.type";
import type { BlogPost } from "../types";
import CabinetDrawers from "./Cabinet.Drawers";
import CabinetReveal from "./Cabinet.Reveal";

/**
 * 04 · Most read this month: a steel filing cabinet, one drawer per note.
 * Open a drawer and its folder slides out beside the cabinet (an accordion
 * below lg). Entrance: Cabinet.Reveal; drawers: Cabinet.Drawers.
 */
function CabinetSection({ posts }: { posts: readonly BlogPost[] }) {
  /** The four most-read notes, most read first. */
  const mostRead = [...posts].sort((a, b) => b.reads - a.reads).slice(0, 4);
  return (
    <CabinetReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:pt-[94px] lg:pb-[110px]`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:w-[calc(620px*var(--hs))]">
            <Eyebrow data-head="label">{cabinet.eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" type={BLOG_H2} headline={cabinet.headline} />
          </div>
          <BodyText data-head="lead" type={BLOG_BODY} className="lg:mt-11 lg:w-[calc(480px*var(--hs))] lg:shrink-0">
            {cabinet.lead}
          </BodyText>
        </div>

        <CabinetDrawers posts={mostRead} />
      </Container>
    </CabinetReveal>
  );
}

export default CabinetSection;
