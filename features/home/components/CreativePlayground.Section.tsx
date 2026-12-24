"use client";

import Image from "next/image";
import SectionLabel from "@/components/website/shared/SectionLabel";
import { creativePlaygroundCopy } from "../constants/creativePlayground.constants";
import { FilingRoom } from "./CreativePlayground.FilingRoom";
import { useCreativePlaygroundReveal } from "../animations/CreativePlayground.Reveal";
import paperWall from "@/public/images/website/home/who-we-are/paper-wall.jpg";
import { titleCase } from "@/features/about/components/SectionIntro";

/**
 * "Our creative playground": the filing room. Finished campaigns live in the
 * cabinet's drawers and in the drawers sliding along the desk; pull one out and
 * Neha puts its case file on the desk and stamps it.
 *
 *  - xl (1280+): the Figma desktop layout (node 75:1109): heading and intro side
 *    by side, the room scaled to the screen's width (1:1 at 1440, larger on wider
 *    screens, so it always runs edge to edge); the heading stays in the container.
 * The almirah, the case file and Neha are drawn at 92% of their Figma size.
 *  - smaller screens: heading, then intro, then the room scaled to the screen's
 *    width as one piece, then "View all projects".
 * The room keeps its 1440 layout on every screen, so its animations are unchanged.
 * It all makes an entrance as it scrolls into view (see useCreativePlaygroundReveal).
 */
function CreativePlaygroundSection() {
  const ref = useCreativePlaygroundReveal();
  return (
    <section ref={ref} id="creative-playground" // (no padding under the room: it ends the section; phones keep a little under their "View all projects" button)
      className="relative isolate overflow-hidden pt-12 pb-10 md:pt-16 lg:pb-0">
      {/* paper wall, washed the filing room's own peach, so the heading is on the room's wall (one scene, not a band above it) */}
      <Image src={paperWall} alt="Paper wall behind the creative playground" title="Paper wall behind the creative playground" aria-hidden="true" fill sizes="100vw" className="-z-10 object-cover object-top" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(239,205,170,0.86)]" />

      {/* heading + intro (side by side on desktop, as in Figma) */}
      <div className="site-container flex flex-col gap-5 xl:h-[220px] xl:flex-row xl:items-center xl:gap-[calc(49px*var(--hs))]">
        <div className="flex flex-col gap-4 xl:w-[calc(613px*var(--hs))] xl:shrink-0">
          <div data-cp="label">
            <SectionLabel>{creativePlaygroundCopy.label}</SectionLabel>
          </div>
          <h2 data-cp="heading" className="text-[clamp(2rem,1.45rem+2.35vw,3rem)] leading-[normal] font-bold text-ink-soft lg:text-[48px]">{titleCase(creativePlaygroundCopy.heading)}</h2>
        </div>
        <p data-cp="intro" className="max-w-[calc(575px*var(--hs))] font-inter text-lg leading-8 tracking-[-0.3px] text-stone md:text-xl md:leading-9 lg:text-[19px] lg:leading-[30px] xl:w-[calc(575px*var(--hs))] xl:shrink-0 xl:pt-[100px]">
          {creativePlaygroundCopy.intro}
        </p>
      </div>

      {/* the room and "View all projects" */}
      <div className="mt-8 md:mt-12 xl:mt-[55px]">
        <FilingRoom />
      </div>
    </section>
  );
}

export default CreativePlaygroundSection;
