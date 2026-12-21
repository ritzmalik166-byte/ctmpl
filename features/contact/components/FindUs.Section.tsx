import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { findUs } from "../constants/contact.constants";
import FindUsMap from "./FindUs.Map";
import FindUsSocial from "./FindUs.Social";

/**
 * 04 · Find us (Figma 316:2361): directions and the socials on the left; on
 * the right the live Google map as a tilted paper sheet, a paper car driving
 * in to the studio's pin (FindUs.Map), with "Explore the live map" and
 * "Open in Google Maps" under it.
 */
function FindUsSection() {
  const { eyebrow, headline, intro, online } = findUs;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-14 pt-20 pb-24 lg:h-[calc(830px*var(--hs))] lg:flex-row lg:justify-between lg:gap-0 lg:pt-[90px] lg:pb-0`}>
        <div className="lg:w-[calc(520px*var(--hs))]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-[22px] max-w-[calc(460px*var(--hs))]">{intro}</BodyText>

          <p className="mt-8 font-typewriter text-xs leading-[13.5px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">{online}</p>
          <FindUsSocial />
        </div>

        {/* the map: the live Google map as a paper sheet on the table, with the drive in (FindUs.Map) */}
        <div className="relative w-full max-w-[698px] self-center wide-zoom lg:-mt-4 lg:w-[698px] lg:self-start">
          <FindUsMap />
        </div>
      </Container>
    </section>
  );
}

export default FindUsSection;
