import type { CSSProperties, ReactNode } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { HeadlineText } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import type { Drawer } from "../constants/portfolio.constants";

/**
 * One drawer of the filing room (Figma "Drawer · Print" 316:225 and its
 * sisters): the green drawer label, the medium's name and its story with a
 * "View more" button on the left (440 px); its work pinned up on the right.
 * Desktop: the work is placed as in Figma (children use the frame's px, see
 * `framePosition`); below lg it follows the copy.
 */
function DrawerSection({ drawer, children }: { drawer: Drawer; children: ReactNode }) {
  return (
    <section id={drawer.id} className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint={drawer.tint} />

      <Container
        className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-(--h) lg:pt-24 lg:pb-0`}
        style={{ "--h": `${drawer.height}px` } as CSSProperties}
      >
        <div className="relative z-10 lg:w-[500px]">
          <p className="flex h-10 w-[150px] items-center justify-center rounded-[4px] bg-[#7e8a6b] font-typewriter text-[13px] leading-[14.6px] font-bold tracking-[1.5px] text-[#fbf7ee] uppercase shadow-[0_3px_6px_rgb(61_41_20/0.15)]">
            {drawer.number}
          </p>

          <h2 className="mt-5 text-[40px] leading-[46px] font-bold tracking-[-0.5px] text-ink-soft sm:text-[52px] sm:leading-[58px]">
            <HeadlineText headline={drawer.title} />
          </h2>

          <div className="mt-5 max-w-[440px] space-y-3.5 font-inter text-base leading-[26.5px] tracking-[-0.2px] text-stone sm:text-[16.5px]">
            {drawer.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>

          <ButtonLink href={drawer.action.href} variant="gradient" className="mt-[34px] w-[150px]">
            {drawer.action.label}
          </ButtonLink>
        </div>

        <div className="mt-14 lg:mt-0">{children}</div>
      </Container>
    </section>
  );
}

/** The 1237 px column starts 101.5 px into the 1440 frame. */
const COLUMN_X = 101.5;

/**
 * Where a pinned piece sits on desktop: its top-left in the Figma section (px),
 * tilted about that corner. Pair with the `PINNED` classes.
 */
export function framePosition(x: number, y: number, rotate: number, width?: number) {
  return {
    "--x": `${((x - COLUMN_X) / 1237) * 100}%`, // (a share of the column, so pieces spread with it on large screens)
    "--y": `${y}px`,
    "--w": width ? `${width}px` : undefined,
    rotate: `${rotate}deg`,
  } as CSSProperties;
}
/** Absolutely placed from lg (by `framePosition`); in the flow below it. */
export const PINNED = "relative origin-top-left lg:absolute lg:top-(--y) lg:left-(--x) lg:w-(--w)";

export default DrawerSection;
