import Link from "next/link";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { floorHref, floors } from "../constants/floors";
import { headline as parseHeadline } from "../constants/paper";
import type { ElevatorProps } from "../types";

/**
 * Other floors · Elevator directory (Figma 314:144): the lift's dark board
 * with a brass frame, one plate per floor; this floor's plate is lit brass
 * ("You are here"), the others link to their floors.
 */
function ElevatorSection({
  current,
  eyebrow = "Take the lift",
  headline = parseHeadline("Seven floors. [Ride up] to another one."),
}: ElevatorProps) {
  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-[520px] lg:pt-[90px] lg:pb-0`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading headline={headline} className="lg:max-w-[900px]" />

        <nav aria-label="Service floors" className="mt-12 rounded-xl bg-[#3a3128] p-2.5 shadow-[0_12px_26px_rgb(61_41_20/0.22)] lg:mt-14">
          <ul className="grid grid-cols-2 gap-3 rounded-lg border-[1.5px] border-[#c9a472] px-[8.5px] py-[10.5px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {floors.map((floor) => {
              const isHere = floor.slug === current;
              const plate = (
                <>
                  <span
                    className={cn(
                      "flex size-[34px] items-center justify-center rounded-full text-base leading-[19.5px] font-bold",
                      isHere ? "bg-[#3a3128] text-[#c9a472]" : "bg-[#c9a472] text-[#3a3128]",
                    )}
                  >
                    {floor.number}
                  </span>
                  <span className={cn("mt-3.5 text-[17px] leading-5 font-bold", isHere ? "text-ink-warm" : "text-[#fbf7ee]")}>{floor.name}</span>
                  <span
                    className={cn(
                      "mt-auto font-typewriter text-[10.5px] leading-[11.8px] font-bold tracking-[1px] uppercase",
                      isHere ? "text-ink-warm" : "text-[#d8b98a]",
                    )}
                  >
                    {isHere ? "You are here" : "Go to floor →"}
                  </span>
                </>
              );
              const plateClass = "flex h-[156px] flex-col rounded-lg px-3.5 pt-3.5 pb-4";

              return (
                <li key={floor.slug}>
                  {isHere ? (
                    <div aria-current="page" className={cn(plateClass, "bg-[#c9a472]")}>
                      {plate}
                    </div>
                  ) : (
                    <Link
                      href={floorHref(floor.slug)}
                      className={cn(
                        plateClass,
                        "bg-[#4a3f33] transition-colors duration-200 hover:bg-[#574a3c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a472]",
                      )}
                    >
                      {plate}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </Container>
    </section>
  );
}

export default ElevatorSection;
