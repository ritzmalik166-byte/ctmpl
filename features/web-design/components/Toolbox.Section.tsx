"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Container from "@/components/ui/Container";
import { Note, paperColors, PaperWall, Pin, type PaperColor, type PinColor } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import corkBoard from "@/public/images/website/about/cork-board.png";
import { toolbox } from "../constants/webDesign.constants";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "@/features/service-floor/constants/type";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Each tag's paper, pin and tilt, by its place in the row. */
const LOOKS: readonly { paper: PaperColor; pin: PinColor; rotate: number }[] = [
  { paper: "notepaper", pin: "red", rotate: -2 },
  { paper: "yellow", pin: "navy", rotate: 1.5 },
  { paper: "pink", pin: "green", rotate: -1 },
  { paper: "green", pin: "tan", rotate: 2 },
  { paper: "blue", pin: "terracotta", rotate: -1.5 },
];

/**
 * 06 · The toolbox: the tools on our desk, pinned as paper tags to a framed
 * cork board, two rows that slide past each other as you scroll; a note on
 * the wall beside it says we pick the stack for the job.
 */
function ToolboxSection() {
  const ref = useRef<HTMLElement>(null);
  const { eyebrow, headline, lead, rows, note } = toolbox;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>("[data-row]", root).forEach((row, i) => {
        const travel = () => Math.max(0, row.scrollWidth - row.parentElement!.clientWidth);
        gsap.fromTo(
          row,
          { x: () => (i % 2 ? -travel() : 0) },
          {
            x: () => (i % 2 ? 0 : -travel()),
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className="relative grid grid-cols-[minmax(0,1fr)] gap-12 pt-20 pb-24 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end lg:gap-14 lg:pt-[94px] lg:pb-[110px]">
        <div className="lg:col-span-2">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} type={FLOOR_H2_TYPE} className="lg:max-w-[820px]" />
          <BodyText type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[760px]">{lead}</BodyText>
        </div>

        {/* the cork board in its wooden frame */}
        <div className="rounded-[14px] bg-[#8a5d38] p-3 shadow-[0_14px_28px_rgb(61_41_20/0.25)]">
          <div
            className="relative space-y-9 overflow-hidden rounded-[6px] py-10 shadow-[inset_0_3px_10px_rgb(61_41_20/0.35)]"
            style={{ backgroundImage: `url(${corkBoard.src})`, backgroundSize: "240px" }}
          >
            {rows.map((row, r) => (
              <div key={r}>
                <ul data-row className="flex w-max gap-6 px-8">
                  {[...row, ...row].map((tool, i) => {
                    const look = LOOKS[(i + r * 2) % LOOKS.length];
                    return (
                      <li key={`${tool}-${i}`} aria-hidden={i >= row.length || undefined} className="relative shrink-0 pt-1.5">
                        <span
                          className={cn(
                            "block rounded-[4px] px-5 py-3 text-lg font-bold whitespace-nowrap text-ink-warm drop-shadow-note lg:text-xl",
                            paperColors[look.paper],
                          )}
                          style={{ rotate: `${look.rotate}deg` }}
                        >
                          {tool}
                        </span>
                        <Pin color={look.pin} className="top-0 left-[calc(50%-7px)]" />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="relative max-w-[320px] lg:mb-6">
          <Note color="notepaper" rotate={2} className="px-6 pt-7 pb-7">
            <BodyText className="text-ink-warm sm:text-base sm:leading-[25px]">{note}</BodyText>
          </Note>
          <Pin color="red" className="-top-1.5 left-[calc(50%-7px)]" />
        </div>
      </Container>
    </section>
  );
}

export default ToolboxSection;
