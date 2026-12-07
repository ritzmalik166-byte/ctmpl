import Container from "@/components/ui/Container";
import { DESKTOP_FIT } from "../constants/about.layout";
import { numbersContent, type StatNote } from "../constants/about.constants";
import { Note, PaperWall, Pin } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 03 · By the numbers: four sticky notes pinned to a cork board (Figma 286:68). */
function ByTheNumbersSection() {
  const { eyebrow, headline, intro, stats } = numbersContent;

  return (
    <section id="by-the-numbers" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[90px] lg:h-[700px] lg:pb-0`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} className="lg:whitespace-nowrap" />
          </div>
          <BodyText className="lg:mt-[60px] lg:w-[356px] lg:shrink-0">{intro}</BodyText>
        </div>

        {/*
          The cork board (1236 × 420 from y 236, its 12 px frame drawn outside that box as in Figma). From lg it is the Figma board, notes at their pinned
          places, scaled down as one piece on narrower desktops; below lg the notes wrap across it.
        */}
        <div className="mt-10 lg:absolute lg:-inset-x-3 lg:top-[224px] lg:mt-0 lg:@container lg:aspect-[1260/444]">
          <div className="relative flex flex-wrap justify-center gap-x-10 gap-y-12 rounded-xl border-12 border-[#8a6038] bg-[#c4986a] bg-[url(/images/website/about/cork-board.png)] bg-size-[320px_320px] bg-blend-multiply px-4 py-12 shadow-[0_14px_30px_0_rgba(61,41,20,0.22)] lg:absolute lg:top-0 lg:left-0 lg:block lg:h-[444px] lg:w-[1260px] lg:origin-top-left lg:p-0 lg:[scale:min(1,tan(atan2(100cqw,1260px)))]">
            {stats.map((stat) => (
              <StatSticky key={stat.label} stat={stat} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/** One stat on a 250 × 270 sticky note, its pin pushed in at the top. */
function StatSticky({ stat }: { stat: StatNote }) {
  return (
    <div className={`relative h-[270px] w-[250px] shrink-0 lg:absolute ${stat.position}`}>
      <Note color={stat.color} rotate={stat.rotate} className="size-full">
        <p className="absolute top-10 left-[26px] text-[58px] leading-normal font-bold tracking-[-1.5px] whitespace-nowrap text-ink-warm">
          {stat.value}
        </p>
        <span aria-hidden="true" className="absolute top-[122px] left-[26px] h-[3px] w-[60px] bg-terracotta-deep" />
        <p className="absolute top-[140px] left-[26px] w-[200px] font-caveat text-[30px] leading-8 font-bold text-marker-navy">{stat.label}</p>
      </Note>
      <Pin color={stat.pin} style={stat.pinAt} />
    </div>
  );
}

export default ByTheNumbersSection;
