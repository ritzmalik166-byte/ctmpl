import Image from "next/image";
import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { ourStoryContent } from "../constants/about.constants";
import { Note, PaperWall, QuoteCard, Tape, Tilted } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";
import ScaledStage from "./ScaledStage";
import stampRing from "@/public/images/website/about/stamp-ring.svg";

/** 02 · Our story: how a cup of coffee became the agency, with the founding stamp and note (Figma 286:43). */
function OurStorySection() {
  const { eyebrow, headline, paragraphs, quote } = ourStoryContent;

  return (
    <AboutReveal kind="story" id="our-story" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[104px] lg:min-h-[calc(860px*var(--hs))] lg:pb-24`}>
        <div className="grid gap-y-6 lg:grid-cols-[minmax(0,calc(560px*var(--hs)))_minmax(0,calc(578px*var(--hs)))] lg:justify-between lg:gap-x-12">
          <div className="lg:row-span-2">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} />

            {/* the quote card and, below it, the stamp and note (after the story on phones) */}
            <div className="mt-14 hidden flex-col items-center gap-12 lg:flex lg:items-start">
              <QuoteCard data-ab="quote" data-ab-hover="" {...quote} rotate={1.2} tapeRotate={2} className="w-full lg:-ml-[1.8px]" />
              <div data-ab-drift="22" className="w-full max-w-[453px] lg:ml-[calc(64px*var(--hs))] lg:max-w-[calc(453px*var(--hs))]">
                <FoundingDesk />
              </div>
            </div>
          </div>
          <div className="lg:mt-3.5 lg:-mr-1.5">
            {paragraphs.map((text, index) => (
              <BodyText data-ab="body" key={index} className={index > 0 ? "mt-[18px]" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center gap-12 lg:hidden">
            <QuoteCard data-ab="quote" {...quote} rotate={1.2} tapeRotate={2} className="w-full max-w-[660px]" />
            <div className="w-full max-w-[453px]">
              <FoundingDesk />
            </div>
          </div>
        </div>
      </Container>
    </AboutReveal>
  );
}

/** The "EST. 16.08" rubber stamp and the yellow "Two friends." sticky note (453 × 299 Figma px). */
function FoundingDesk() {
  const { stamp, note } = ourStoryContent;

  return (
    <div data-ab-group="desk">
      <ScaledStage width={453} height={299}>
        <Tilted x={118.59} y={119.36} rotate={-8}>
          <div data-ab="stamp" className="relative size-[210px] rounded-full border-4 border-terracotta-deep text-center text-terracotta-deep opacity-88">
            <Image src={stampRing} alt="Ink stamp ring, our story" title="Ink stamp ring, our story" aria-hidden="true" width={182} height={182} className="absolute top-2.5 left-2.5 size-[182px] max-w-none" />
            <p className="absolute top-[42px] left-[101px] w-[210px] -translate-x-1/2 font-typewriter text-sm leading-normal font-bold tracking-[3px]">
              {stamp.top}
            </p>
            <p className="absolute top-16 left-[101px] w-[210px] -translate-x-1/2 text-[46px] leading-normal font-bold">{stamp.date}</p>
            <p className="absolute top-[120px] left-[101px] w-[210px] -translate-x-1/2 font-typewriter text-sm leading-normal font-bold tracking-[2px]">
              {stamp.bottom}
            </p>
          </div>
        </Tilted>

        <Tilted x={341.37} y={197.44} rotate={-4}>
          <Note data-ab="note" color="yellow" className="h-[190px] w-[210px]">
            <p className="absolute top-7 left-5 w-[175px] font-instrument text-[27px] leading-[31px] font-bold text-marker-navy">
              {note.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </Note>
          {/* across the middle of the note's top edge, half on it. Placed without a CSS translate: the entrance (GSAP) would drop it */}
          <Tape data-ab="tape" width={70} rotate={2} className="-top-2.5 left-[70px]" />
        </Tilted>
      </ScaledStage>
    </div>
  );
}

export default OurStorySection;
