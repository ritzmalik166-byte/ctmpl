import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import AudioPlayer from "@/components/website/shared/AudioPlayer";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { episodes } from "../constants/podcasts.constants";

/**
 * 03 · Episodes (Figma 316:2602): an episode per taped-up card, its number,
 * title and summary on the left, the paper player with Play (and Download, once its audio file is here) on the right.
 */
function EpisodesSection() {
  const { eyebrow, headline, player, play, download, items } = episodes;

  return (
    <section id="episodes" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-[960px] lg:pt-[94px] lg:pb-0`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading headline={headline} />

        <div className="mt-14 space-y-10 lg:mt-[66px]">
          {items.map((item) => (
            <article
              key={item.number}
              className="relative grid grid-cols-[minmax(0,1fr)] gap-8 rounded-[10px] bg-index-card px-6 pt-9 pb-8 shadow-[0_10px_24px_rgb(61_41_20/0.13)] sm:px-10 lg:h-[280px] lg:grid-cols-[640px_456px] lg:justify-between lg:gap-0 lg:pb-0"
              style={{ rotate: `${item.rotate}deg` }}
            >
              <Tape width={100} rotate={item.tape} className="-top-2.5 left-[calc(50%-60px)] origin-top-left" />

              <div>
                <p className="font-typewriter text-[13px] leading-[14.6px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">{item.number}</p>
                <h3 className="mt-[9px] text-2xl leading-[30px] font-bold text-ink-warm sm:text-[28px] sm:leading-[33px]">{item.title}</h3>
                <p className="mt-4 font-inter text-base leading-[25.5px] text-stone">{item.summary}</p>
              </div>

              <div className="lg:pt-1">
                <AudioPlayer title={player} length={item.length} bars={39} className="bg-[#f6f1e7]" />
                <div className="mt-[30px] flex flex-wrap gap-3">
                  <ButtonLink href={item.watch} title={play} target="_blank" rel="noopener noreferrer" variant="gradient" className="w-[120px] px-0">
                    {play}
                  </ButtonLink>
                  {/* only with a real audio file: without one it saved this page's HTML */}
                  {item.audio && (
                    <ButtonLink href={item.audio} title={download} variant="paper" download className="w-[140px] px-0">
                      {download}
                    </ButtonLink>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default EpisodesSection;
