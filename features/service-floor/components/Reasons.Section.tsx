import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin } from "@/features/about/components/Paper";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { noteLook } from "../constants/paper";
import type { ReasonsProps } from "../types";
import SectionHeader from "./SectionHeader";
import { TABLET_LONE_CARD } from "../constants/type";
import ReasonsReveal from "./Reasons.Reveal";

/** Note width per row size (Figma: 396 px three to a row, 291 px four to a row). */
const NOTE_WIDTH = { 3: 396, 4: 291 } as const;

/**
 * 04 · Why choose us (Figma 314:462): reasons on coloured sticky notes, each
 * pinned at the top, three or four to a row.
 */
function ReasonsSection({ eyebrow, headline, lead, columns = 3, items, height }: ReasonsProps) {
  const width = NOTE_WIDTH[columns];
  const scale = width / NOTE_WIDTH[3];
  const layout = {
    "--h": height ? `calc(${height}px * var(--hs))` : undefined,
    "--note": `${width}px`,
    "--gap": `calc((100% - ${columns * width}px * var(--hs)) / ${columns - 1})`, // rows fill the column (1237 px, wider on large screens)
  } as CSSProperties;

  return (
    <ReasonsReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-(--h) lg:pt-[94px] lg:pb-[113px]`} style={layout}>
        <SectionHeader eyebrow={eyebrow} headline={headline} lead={lead} />

        <ul data-reasons="notes" className="mt-14 grid items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-[61px] lg:flex lg:flex-wrap lg:justify-center lg:gap-x-(--gap) lg:gap-y-10">
          {items.map((item, index) => {
            const look = noteLook(index);
            return (
              <li key={item.title} data-reasons="slot" className={`relative wide-zoom lg:w-(--note) ${TABLET_LONE_CARD}`}>
                <div data-reasons="holder" style={{ translate: `${look.x * scale}px ${look.y * scale}px` }}>
                  <Note data-reasons="note" color={look.color} rotate={look.rotate} className="min-h-[180px] px-[26px] pt-7 pb-[30px]">
                    <h3 data-reasons="title" className="text-[22px] leading-[27px] font-bold text-ink-warm">{item.title}</h3>
                    <p data-reasons="text" className="mt-3 font-inter text-[15.5px] leading-6 text-[#4d4640]">{item.text}</p>
                  </Note>
                </div>
                <Pin data-reasons="pin" color={look.pin} className="top-[4.6px] left-[calc(50%-6px)]" />
              </li>
            );
          })}
        </ul>
      </Container>
    </ReasonsReveal>
  );
}

export default ReasonsSection;
