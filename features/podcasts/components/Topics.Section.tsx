import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { topics } from "../constants/podcasts.constants";

/** 04 · What we talk about (Figma 316:2718): a pinned sticky note per topic the show covers. */
function TopicsSection() {
  const { eyebrow, headline, notes } = topics;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-[582px] lg:pt-[94px] lg:pb-0`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading headline={headline} className="lg:max-w-[700px]" />

        <ul className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-[56px] lg:grid-cols-[291px_291px_291px_291px] lg:justify-between">
          {notes.map((note) => (
            <li key={note.title} className="relative">
              <Note color={note.color} rotate={note.rotate} className="min-h-[170px] px-[27px] pt-[27px] pb-6 shadow-[0_10px_24px_rgb(61_41_20/0.13)] drop-shadow-none">
                <h3 className="text-[22px] leading-[27px] font-bold text-ink-warm">{note.title}</h3>
                <p className="mt-2.5 max-w-[240px] font-inter text-[15.5px] leading-6 text-[#4d4640]">{note.text}</p>
              </Note>
              <Pin color={note.pin} className="-top-px left-[calc(50%-7px)]" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default TopicsSection;
