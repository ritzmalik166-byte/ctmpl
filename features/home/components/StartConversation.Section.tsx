"use client";

import Image from "next/image";
import SectionLabel from "@/components/website/shared/SectionLabel";
import { startConversationCopy } from "../constants/startConversation.constants";
import { MeetingRoom } from "./StartConversation.MeetingRoom";
import { useScrollReveal } from "@/lib/animations/scrollReveal";
import paperWall from "@/public/images/website/home/who-we-are/paper-wall.jpg";
import { titleCase } from "@/features/about/components/SectionIntro";

/**
 * "Start a conversation": book the meeting room.
 *  - xl (1280+): the Figma layout (node 75:315) in a 1440 frame, centred:
 *    heading and intro side by side, the meeting room door beside the booking
 *    clipboard (the café counter under it is the site footer: see Footer);
 *  - lg (1024–1279): heading and intro stacked, the door (smaller) beside the
 *    clipboard; the booking animation as on desktop;
 *  - below lg: heading, intro, just the clipboard (full-size form, no door;
 *    a sent request is torn off the board).
 * See MeetingRoom.
 */
function StartConversationSection() {
  const ref = useScrollReveal();
  return (
    <section ref={ref} id="start-a-conversation" className="relative isolate overflow-hidden pt-12 pb-12 md:pt-16 md:pb-16 xl:p-0">
      {/* paper wall, washed cool grey-blue */}
      <Image src={paperWall} alt="Paper wall behind the start a conversation section" title="Paper wall behind the start a conversation section" aria-hidden="true" fill sizes="100vw" className="-z-10 object-cover object-[50%_99%]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(217,226,230,0.6)]" />

      <div className="xl:relative xl:left-1/2 xl:h-[calc(1110px*var(--hs))] xl:w-[calc(1440px*var(--hs))] xl:-translate-x-1/2">
        {/* heading + intro */}
        <div className="max-xl:site-container flex flex-col gap-5 xl:absolute xl:top-[calc(107px*var(--hs))] xl:left-[calc((1440px*var(--hs)-min(100vw-2*var(--gutter),var(--container-site)))/2)] xl:h-[180px] xl:flex-row xl:items-center xl:gap-[calc(49px*var(--hs))]">
          <div className="flex flex-col gap-4 xl:w-[calc(545px*var(--hs))]">
            <div data-sr="label">
              <SectionLabel>{startConversationCopy.label}</SectionLabel>
            </div>
            <h2 data-sr="words" className="text-[clamp(2rem,1.45rem+2.35vw,3rem)] leading-[normal] font-bold text-ink-soft lg:text-[48px]">{titleCase(startConversationCopy.heading)}</h2>
          </div>
          <p data-sr="words" className="max-w-[calc(575px*var(--hs))] font-inter text-lg leading-8 tracking-[-0.3px] text-stone md:text-xl md:leading-9 lg:text-[19px] lg:leading-[30px] xl:w-[calc(575px*var(--hs))] xl:pt-[60px]">
            {startConversationCopy.intro}
          </p>
        </div>

        {/* the meeting room door and the booking clipboard (sending a request plays out between them) */}
        <MeetingRoom className="max-xl:mt-10 md:max-xl:mt-14 xl:wide-zoom" />

      </div>
    </section>
  );
}

export default StartConversationSection;
