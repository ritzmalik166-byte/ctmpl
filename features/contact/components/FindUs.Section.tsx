import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { findUs } from "../constants/contact.constants";

/** The paper map's blocks: x, y, width, height (px in its 698 × 560 frame) and paper colour. */
const BLOCKS = [
  [40, 40, 160, 110, "#cfe3c6"],
  [290, 230, 150, 120, "#d9e2e6"],
  [520, 410, 150, 120, "#cfe3c6"],
  [40, 420, 160, 110, "#f7cfc0"],
  [520, 40, 150, 110, "#e9dcd2"],
] as const;

/** A shape on the map, from its px in the 698 × 560 drawing (as percentages, so the map scales on small screens). */
const box = (x: number, y: number, width: number, height: number): CSSProperties => ({
  left: `${(x / 698) * 100}%`,
  top: `${(y / 560) * 100}%`,
  width: `${(width / 698) * 100}%`,
  height: `${(height / 560) * 100}%`,
});

/**
 * 04 · Find us (Figma 316:2361): directions and the socials on the left; on
 * the right a paper map of the block (roads, the expressway, the studio's red
 * pin and its label) with an "Open in Google Maps" button.
 */
function FindUsSection() {
  const { eyebrow, headline, intro, online, social, map } = findUs;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-14 pt-20 pb-24 lg:h-[760px] lg:flex-row lg:justify-between lg:gap-0 lg:pt-[90px] lg:pb-0`}>
        <div className="lg:w-[520px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-[22px] max-w-[460px]">{intro}</BodyText>

          <p className="mt-8 font-typewriter text-xs leading-[13.5px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">{online}</p>
          <ul className="mt-[15px] flex flex-wrap gap-[3px] gap-y-2.5">
            {social.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-(--w) items-center justify-center rounded-full border border-[#e2d6c3] bg-index-card font-inter text-[13px] leading-[15.7px] font-bold text-ink shadow-[0_3px_8px_rgb(61_41_20/0.08)] transition-colors hover:bg-white"
                  style={{ "--w": `${item.width}px` } as CSSProperties}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* the map: 698 × 560 from (640, 96) */}
        <div className="relative w-full max-w-[698px] self-center lg:mt-1.5 lg:w-[698px] lg:self-start">
          <div
            className="relative aspect-[698/560] overflow-hidden rounded-[10px] bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.18)]"
            role="img"
            aria-label="Map of Corporate Park, Sector 142, Noida, with the Creative Thinks Media studio pinned at Tower A2."
          >
            {/* roads, and the expressway on the slant */}
            <span className="absolute inset-x-0 bg-[#fbf7ee]" style={box(0, 180, 698, 26)} />
            <span className="absolute inset-x-0 bg-[#fbf7ee]" style={box(0, 380, 698, 18)} />
            <span className="absolute inset-y-0 bg-[#fbf7ee]" style={box(230, 0, 22, 560)} />
            <span className="absolute inset-y-0 bg-[#fbf7ee]" style={box(470, 0, 16, 560)} />
            <span className="absolute origin-top-left rotate-12 bg-[#f2d9a9]" style={box(-60, 60, 900, 30)} />
            {BLOCKS.map(([x, y, w, h, color]) => (
              <span key={`${x}-${y}`} className="absolute rounded-[4px]" style={{ ...box(x, y, w, h), background: color }} />
            ))}

            {/* the studio's pin */}
            <span className="absolute rounded-full bg-brand-red shadow-[0_6px_10px_rgb(61_41_20/0.25)]" style={box(340, 200, 60, 60)} />
            <span className="absolute rounded-full bg-white" style={box(358, 218, 24, 24)} />
            <span className="absolute bg-brand-red" style={box(367, 254, 6, 30)} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[10px] border-10 border-white" />
          </div>

          {/* the label and the button sit over the drawing, at its scale on desktop */}
          <div
            className="absolute rounded-[4px] bg-index-card px-4 pt-2.5 pb-1.5 shadow-[0_10px_24px_rgb(61_41_20/0.13)] max-lg:top-[54%] max-lg:left-1/2 max-lg:-translate-x-1/2 lg:top-[300px] lg:left-[250px] lg:h-16 lg:w-60"
          >
            <p className="text-base leading-[19.5px] font-bold whitespace-nowrap text-ink-warm">{map.name}</p>
            <p className={`${HANDWRITING} mt-[4.5px] text-[19px] leading-[23.9px] font-bold whitespace-nowrap text-marker-navy`}>{map.floor}</p>
          </div>
          <ButtonLink
            href={map.action.href}
            variant="gradient"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 w-[200px] px-0 lg:absolute lg:top-[480px] lg:left-[470px] lg:mt-0"
          >
            {map.action.label}
          </ButtonLink>

          <Tape width={100} rotate={2} className="-top-2.5 left-[309px] origin-top-left max-sm:left-[calc(50%-50px)]" />
        </div>
      </Container>
    </section>
  );
}

export default FindUsSection;
