import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { aboutPodcast } from "../constants/podcasts.constants";

/**
 * 02 · About the podcast (Figma 316:2585): headline and a pinned sticky note
 * ("Podcast = iPod + Broadcast") on the left, the story on the right.
 */
function AboutPodcastSection() {
  const { eyebrow, headline, paragraphs, note } = aboutPodcast;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-12 pt-20 pb-24 lg:h-[575px] lg:flex-row lg:justify-between lg:gap-0 lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[540px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />

          {/* 420 × 150 from (130, 298), tilted 2.5° */}
          <div className="relative mt-12 w-full max-w-[420px] lg:mt-[60px] lg:ml-[28.5px]">
            <Note color="yellow" rotate={2.5} className="min-h-[150px] origin-top-left px-[26px] pt-[30px] pb-6 shadow-[0_10px_24px_rgb(61_41_20/0.13)] drop-shadow-none">
              <p className={`${HANDWRITING} text-[22px] leading-[30px] font-bold whitespace-pre-line text-marker-navy sm:text-2xl sm:leading-[34px]`}>{note}</p>
            </Note>
            <Pin color="terracotta" className="-top-px left-[203px]" />
          </div>
        </div>

        <div className="space-y-4 lg:mt-6 lg:w-[578px]">
          {paragraphs.map((text) => (
            <BodyText key={text}>{text}</BodyText>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default AboutPodcastSection;
