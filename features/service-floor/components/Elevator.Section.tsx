import Link from "next/link";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { floorHref, floors, getFloor } from "../constants/floors";
import { headline as parseHeadline } from "../constants/paper";
import type { ElevatorProps } from "../types";
import ElevatorReveal from "./Elevator.Reveal";
import ElevatorTrack from "./Elevator.Track";
import { FLOOR_H2_TYPE } from "../constants/type";

/** One brass lift door: brushed metal with a fine vertical grain and a recessed panel; the edge at the seam is trimmed in brass. */
const DOOR =
  "absolute inset-y-0 w-1/2 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_4px),linear-gradient(90deg,#43392e,#66563f_45%,#57483a_60%,#43392e)]";

/**
 * Other floors · Elevator directory (Figma 3:287, CTM Radio file): the lift's dark board
 * with a brass frame, all ten plates on one 5 × 2 grid (one sliding row on tablets and phones, see Elevator.Track); this floor's plate is lit brass
 * ("You are here"), the others link to their floors. Brass lift doors cover
 * the board until it scrolls into view, and a floor display sits above it
 * (both animated by Elevator.Reveal; without script the doors stay open).
 */
function ElevatorSection({
  current,
  eyebrow = "Take the lift",
  headline = parseHeadline("Ten floors. [Ride up] to another one."),
}: ElevatorProps) {
  const here = getFloor(current).number;
  return (
    <ElevatorReveal current={here} className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:pt-[90px] lg:pb-[84px]`}>
        <Eyebrow data-head="label">{eyebrow}</Eyebrow>
        <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} className="lg:max-w-[calc(900px*var(--hs))]" />

        <nav data-lift="board" aria-label="Service floors" className="relative mt-[60px] rounded-xl bg-[#3a3128] p-2.5 shadow-[0_12px_26px_rgb(61_41_20/0.22)] lg:mt-14">
          <div className="rounded-lg border-[1.5px] border-[#c9a472]">
          <ElevatorTrack className="flex cursor-grab snap-x snap-mandatory scroll-px-[8.5px] gap-2.5 overflow-x-auto overscroll-x-contain px-[8.5px] py-[10.5px] [scrollbar-width:none] select-none [&::-webkit-scrollbar]:hidden lg:grid lg:cursor-auto lg:grid-cols-5 lg:overflow-visible lg:select-auto">
            {floors.map((floor) => {
              const isHere = floor.slug === current;
              const plate = (
                <>
                  <span
                    data-lift="button"
                    className={cn(
                      "flex size-[34px] items-center justify-center rounded-full text-base leading-[19.5px] font-bold transition-shadow duration-300",
                      // a lit call button under the pointer
                      !isHere && "group-hover:shadow-[0_0_0_3px_rgb(201_164_114/0.55),0_0_16px_3px_rgb(255_214_150/0.5)]",
                      isHere ? "bg-[#3a3128] text-[#c9a472]" : "bg-[#c9a472] text-[#3a3128]",
                    )}
                  >
                    {floor.number}
                  </span>
                  <span className={cn("mt-3.5 text-[17px] leading-5 font-bold", isHere ? "text-ink-warm" : "text-[#fbf7ee]")}>{floor.name}</span>
                  <span
                    className={cn(
                      "mt-auto font-inter text-[10.5px] leading-[11.8px] font-bold tracking-[1px] uppercase",
                      isHere ? "text-ink-warm" : "text-[#d8b98a]",
                    )}
                  >
                    {isHere ? "You are here" : "Go to floor →"}
                  </span>
                </>
              );
              const plateClass = "flex h-full min-h-[140px] lg:min-h-[calc(140px*var(--hs))] flex-col rounded-lg px-3.5 pt-3.5 pb-4";

              return (
                <li key={floor.slug} className="shrink-0 basis-[calc((100%-10px)/2.3)] snap-start sm:basis-[calc((100%-30px)/3.4)] md:basis-[calc((100%-40px)/4.4)] lg:basis-auto">
                  {isHere ? (
                    <div data-lift="plate" data-here="true" aria-current="page" className={cn(plateClass, "bg-[#c9a472]")}>
                      {plate}
                    </div>
                  ) : (
                    <Link
                      href={floorHref(floor.slug)} title={floor.name}
                      data-lift="plate"
                      data-floor={floor.number}
                      className={cn(
                        plateClass,
                        "group bg-[#4a3f33] transition-colors duration-200 hover:bg-[#574a3c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a472]",
                      )}
                    >
                      {plate}
                    </Link>
                  )}
                </li>
              );
            })}
          </ElevatorTrack>
          </div>

          {/* the floor display over the doors */}
          <div
            data-lift="display"
            aria-hidden="true"
            className="absolute -top-[46px] right-0 flex items-center gap-2 rounded-md border-[1.5px] border-[#c9a472] bg-[#2a231c] px-3 py-1.5 font-inter text-sm leading-4 font-bold text-[#ffcf7a] shadow-[0_6px_14px_rgb(61_41_20/0.2)]"
          >
            <span className="text-[9px] tracking-[1.5px] text-[#d8b98a]">FLOOR</span>
            <span data-lift="arrow" className="inline-block text-[10px] [text-shadow:0_0_6px_rgb(255_207_122/0.8)]">
              ▲
            </span>
            <span className="inline-block h-4 overflow-hidden">
              <span data-lift="digits" className="inline-block [text-shadow:0_0_6px_rgb(255_207_122/0.8)]">
                {String(here).padStart(2, "0")}
              </span>
            </span>
          </div>

          {/* the lift doors, shut until the board is seen (invisible in the markup, so without script it's open) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 overflow-hidden rounded-lg">
            <span data-lift="door-left" className={cn(DOOR, "invisible left-0 border-r-[1.5px] border-[#c9a472]")}>
              <span className="absolute inset-x-[18%] inset-y-[16%] rounded-sm border border-[#c9a472]/35 shadow-[inset_0_1px_3px_rgb(0_0_0/0.35)]" />
            </span>
            <span data-lift="door-right" className={cn(DOOR, "invisible right-0 border-l-[1.5px] border-[#c9a472]")}>
              <span className="absolute inset-x-[18%] inset-y-[16%] rounded-sm border border-[#c9a472]/35 shadow-[inset_0_1px_3px_rgb(0_0_0/0.35)]" />
            </span>
            <span
              data-lift="seam"
              className="invisible absolute inset-y-0 left-[calc(50%-1px)] w-0.5 bg-[#ffe0a8] shadow-[0_0_12px_3px_rgb(255_214_150/0.8)]"
            />
          </div>
        </nav>
      </Container>
    </ElevatorReveal>
  );
}

export default ElevatorSection;
