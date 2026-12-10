import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, TypedLabel } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import { DESKTOP_FIT } from "../constants/service.layout";
import { agencyContent, type RosterNote } from "../constants/service.constants";

/** 02 · What an ad agency does: conventional and digital under one roof, with the two rosters pinned up (Figma 292:532). */
function AgencyRosterSection() {
  const { eyebrow, headline, paragraphs, notes } = agencyContent;

  return (
    <section id="what-we-do" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:h-[628px] lg:pt-[94px] lg:pb-0`}>
        <div className="grid gap-y-6 lg:grid-cols-[minmax(0,560px)_minmax(0,578px)] lg:justify-between lg:gap-x-12">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} />
          </div>
          <div className="lg:mt-6">
            {paragraphs.map((paragraph, index) => (
              <BodyText key={index} className={index > 0 ? "mt-4 lg:mt-[16.5px]" : undefined}>
                {paragraph}
              </BodyText>
            ))}
          </div>
        </div>

        {/* the two rosters on sticky notes, under the headline on desktop */}
        <ul className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-12 lg:mt-0 lg:block">
          {notes.map((note) => (
            <RosterSticky key={note.label} note={note} />
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** One roster: a typed label and the services written underneath in marker. */
function RosterSticky({ note }: { note: RosterNote }) {
  return (
    <li className={cn("relative h-[230px] w-[270px] shrink-0 lg:absolute", note.position)}>
      <Note color={note.color} rotate={note.rotate} className="size-full">
        <Pin color={note.pin} className="left-[128.5px]" style={{ top: note.pinTop }} />
        <TypedLabel className="absolute top-5 left-6 leading-[13px]">{note.label}</TypedLabel>
        <ul className="absolute top-[47px] left-6 font-instrument text-[26px] leading-[31px] font-bold whitespace-nowrap text-marker-navy">
          {note.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Note>
    </li>
  );
}

export default AgencyRosterSection;
