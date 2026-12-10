import type { CSSProperties } from "react";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall, Tape, type tints } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "../constants/service.layout";
import { meetingRoomContent } from "../constants/service.constants";

type MeetingRoomProps = {
  eyebrow?: string;
  headline?: Headline;
  intro?: string;
  /** The wall's wash (Figma: blush on the Service page, blue on Portfolio, Blog and Podcasts). */
  tint?: keyof typeof tints;
  /** The card's first button ("Book the meeting room"; "Suggest a topic" on the Blog page…). */
  action?: { label: string; href: string };
};

/**
 * 05 · Start a conversation: the meeting room is free, with the green call / mail / visit card (Figma 292:532).
 * Also closes every service floor page (Figma 314:191), whose label names the floor: pass it as `eyebrow`,
 * and the inner pages ("CTA · Meeting room", Figma 316:594 and its sisters), each with its own copy.
 */
function MeetingRoomSection({
  eyebrow = meetingRoomContent.eyebrow,
  headline = meetingRoomContent.headline,
  intro = meetingRoomContent.intro,
  tint = "blush",
  action,
}: MeetingRoomProps) {
  const { card } = meetingRoomContent;
  const actions = card.actions.map((item, index) => (index === 0 && action ? { ...item, ...action } : item));

  return (
    <section id="meeting-room" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint={tint} />

      <Container className={`${DESKTOP_FIT} relative flex flex-col items-center gap-14 pt-20 pb-24 lg:h-[560px] lg:flex-row lg:items-start lg:justify-between lg:pt-[104px] lg:pb-0`}>
        <div className="w-full lg:w-[600px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-6 max-w-[560px]">{intro}</BodyText>
        </div>

        {/* 518 × 370, from y 90 of the section, tilted -1.2° */}
        <div className="relative w-full max-w-[518px] lg:-mt-3.5 lg:-mr-[2.8px] lg:w-[518px] lg:shrink-0">
          <div className="relative rounded-[14px] bg-board-green px-6 pt-[45px] pb-10 drop-shadow-note sm:px-[41px] lg:h-[370px] lg:pb-0" style={{ rotate: "-1.2deg" }}>
            <Tape width={90} rotate={1} className="-top-px left-[calc(50%-39.5px)]" />
            <p className="font-typewriter text-[13px] leading-[14.5px] font-bold tracking-[1.6px] text-board-cream">{card.label}</p>

            <p className="mt-[17.5px] text-[26px] leading-8 font-bold text-[#fbf7ee] sm:text-[30px] sm:leading-[38px]">
              {card.phones.map((phone, index) => (
                <Fragment key={phone.href}>
                  {index > 0 && <br />}
                  <a href={phone.href} className="whitespace-nowrap hover:underline">
                    {phone.text}
                  </a>
                </Fragment>
              ))}
            </p>
            <p className="mt-2 font-inter text-base leading-[25px] font-medium break-all text-[#e7e1d2] sm:text-[17px] sm:break-normal">
              <a href={card.email.href} className="hover:underline">
                {card.email.text}
              </a>
            </p>

            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row">
              {actions.map((action) => (
                <ButtonLink
                  key={action.label}
                  href={action.href}
                  variant={action.variant}
                  {...("external" in action ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  style={{ "--w": `${action.width}px` } as CSSProperties}
                  className="max-sm:w-full sm:w-(--w)"
                >
                  {action.label}
                </ButtonLink>
              ))}
            </div>

            <p className="mt-9 font-instrument text-[22px] leading-[27px] font-bold text-board-cream">{card.address}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default MeetingRoomSection;
