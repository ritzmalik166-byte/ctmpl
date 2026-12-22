import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { numbersContent, type StatNote } from "../constants/about.constants";
import { Note, PaperWall, Pin } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 03 · By the numbers: four sticky notes pinned to a cork board (Figma 286:68). */
function ByTheNumbersSection() {
  const { eyebrow, headline, intro, stats } = numbersContent;

  return (
    <AboutReveal kind="numbers" id="by-the-numbers" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:pt-[90px] lg:pb-24`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div>
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} className="lg:max-w-[calc(780px*var(--hs))]" />
          </div>
          <BodyText data-head="lead" className="lg:mt-[40px] lg:w-[calc(400px*var(--hs))] lg:shrink-0">
            {intro}
          </BodyText>
        </div>

        {/*
          The cork board (1236 × 420 below the intro, its 12 px frame drawn outside that box as in Figma). From lg it is the Figma board, notes at their pinned
          places, scaled as one piece to the column's full width at every desktop size (down on narrow ones, up on wider columns); below lg the notes wrap across it.
        */}
        <div className="mt-10 lg:relative lg:-mx-3 lg:mt-12 lg:@container lg:aspect-[1260/444]">
          {/* the CSS scale lives on this wrapper, never on the board GSAP animates (GSAP folds a `scale` into its own transform, which drew the board 1:1 until the entrance ended) */}
          <div className="lg:absolute lg:top-0 lg:left-0 lg:h-[444px] lg:w-[1260px] lg:origin-top-left lg:[scale:tan(atan2(100cqw,1260px))]">
            <div
              data-ab="board"
              className="relative flex flex-wrap justify-center gap-x-10 gap-y-12 rounded-xl border-12 border-[#8a6038] bg-[#c4986a] bg-[url(/images/website/about/cork-board.png)] bg-size-[320px_320px] bg-blend-multiply px-4 py-12 shadow-[0_14px_30px_0_rgba(61,41,20,0.22)] lg:block lg:size-full lg:p-0"
            >
              {stats.map((stat) => (
                <StatSticky key={stat.label} stat={stat} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </AboutReveal>
  );
}

/** One stat on a 250 × 300 sticky note, its pin pushed in at the top. */
function StatSticky({ stat }: { stat: StatNote }) {
  return (
    <div data-ab-group="stat" data-ab-turn={stat.rotate < 0 ? "l" : "r"} className={`relative h-[300px] w-[250px] shrink-0 lg:absolute ${stat.position}`}>
      <Note data-ab="sticky" data-ab-hover="" color={stat.color} rotate={stat.rotate} className="size-full">
        <p
          data-ab-count=""
          className="absolute top-10 left-[26px] text-[58px] tabular-nums leading-normal font-bold tracking-[-1.5px] whitespace-nowrap text-ink-warm"
        >
          {stat.value}
        </p>
        <span data-ab="bar" aria-hidden="true" className="absolute top-[122px] left-[26px] h-[3px] w-[60px] bg-terracotta-deep" />
        <div data-ab="label" className="absolute top-[138px] left-[26px] w-[205px]">
          <p className="font-instrument text-[28px] leading-[30px] font-bold text-marker-navy">{stat.label}</p>
          <p className="mt-2 font-inter text-sm leading-5 text-stone">{stat.text}</p>
        </div>
      </Note>
      <Pin data-ab="pin" color={stat.pin} style={stat.pinAt} />
    </div>
  );
}

export default ByTheNumbersSection;
