import Image from "next/image";
import Container from "@/components/ui/Container";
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
    <section id="our-story" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[104px] lg:h-[860px] lg:pb-0`}>
        <div className="grid gap-y-6 lg:grid-cols-[minmax(0,560px)_minmax(0,578px)] lg:justify-between lg:gap-x-12">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} />
          </div>
          <div className="lg:mt-3.5 lg:-mr-1.5">
            {paragraphs.map((text, index) => (
              <BodyText key={index} className={index > 0 ? "mt-[18px]" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>
        </div>

        {/* the card, stamp and note pinned below (from y 490 on desktop) */}
        <div className="mt-14 flex flex-col items-center gap-12 lg:absolute lg:inset-x-0 lg:top-[490px] lg:mt-0 lg:block">
          <QuoteCard
            {...quote}
            rotate={1.2}
            tapeRotate={2}
            className="w-full max-w-[660px] lg:mt-[36.9px] lg:-ml-[1.8px] lg:h-[215px]"
          />
          <div className="w-full max-w-[453px] lg:absolute lg:top-0 lg:left-[778.5px]">
            <FoundingDesk />
          </div>
        </div>
      </Container>
    </section>
  );
}

/** The "EST. 16.08" rubber stamp and the yellow "Two friends." sticky note (453 × 299 Figma px). */
function FoundingDesk() {
  const { stamp, note } = ourStoryContent;

  return (
    <ScaledStage width={453} height={299}>
      <Tilted x={118.59} y={119.36} rotate={-8}>
        <div className="relative size-[210px] rounded-full border-4 border-terracotta-deep text-center text-terracotta-deep opacity-88">
          <Image src={stampRing} alt="" width={182} height={182} className="absolute top-2.5 left-2.5 size-[182px] max-w-none" />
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
        <Note color="yellow" className="h-[190px] w-[210px]">
          <p className="absolute top-7 left-5 w-[175px] font-caveat text-[27px] leading-[31px] font-bold text-marker-navy">
            {note.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </Note>
      </Tilted>
      <Tape width={70} rotate={6} style={{ left: 323.76, top: 111.6, translate: "-50% -50%" }} />
    </ScaledStage>
  );
}

export default OurStorySection;
