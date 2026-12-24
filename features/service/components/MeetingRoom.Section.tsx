import type { CSSProperties } from "react";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall, Tape, type tints } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "../constants/service.layout";
import { meetingRoomContent } from "../constants/service.constants";
import MeetingRoomReveal from "./MeetingRoom.Reveal";
// the Creative Playground case file's cover cloth (CreativePlayground.CaseFile), so the card reads as one of the studio's files
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";

/** The case file cover: navy linen under a soft sheen (as CaseFile's cover). */
const FILE_COVER: CSSProperties = {
  backgroundColor: "#24303f",
  backgroundImage: `linear-gradient(to bottom right, rgb(255 255 255 / 0.07), transparent 50%, rgb(255 255 255 / 0.06)), url(${linenNavy.src})`,
  backgroundSize: "100% 100%, 256px 256px",
};

/** A chalk line drawn under a link on hover. */
const CHALK_UNDERLINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-position-[0_100%] bg-no-repeat transition-[background-size] duration-500 ease-out hover:bg-[length:100%_2px]";

type MeetingRoomProps = {
  eyebrow?: string;
  headline?: Headline;
  /** One paragraph, or several. */
  intro?: string | readonly string[];
  /** The wall's wash (Figma: blush on the Service page, blue on Portfolio, Blog and Podcasts). */
  tint?: keyof typeof tints;
  /** The card's first button ("Book the meeting room"; "Suggest a topic" on the Blog page…). */
  action?: { label: string; href: string };
  /** The card's second button ("WhatsApp us" unless given). */
  secondaryAction?: { label: string; href: string; external?: boolean };
  /**
   * How it comes in: "door" (default), the card swinging open with a FREE / YOURS sign;
   * "register" (the Clients page's "Sign the register"), the card as a visitor pass,
   * printed, typed and stamped WELCOME (see MeetingRoom.Register).
   */
  reveal?: "door" | "register";
  /** The heading's and paragraphs' size classes, for a page with its own fixed type (the Blog page). */
  type?: { heading: string; body: string };
  /** The call / mail / visit card spans the column below lg (the service floor pages). */
  fullCard?: boolean;
};

/**
 * 05 · Start a conversation: the meeting room is free, with the call / mail / visit card on the case file's navy linen cover (Figma 292:532).
 * Also closes every service floor page (Figma 314:191), whose label names the floor: pass it as `eyebrow`,
 * and the inner pages ("CTA · Meeting room", Figma 316:594 and its sisters), each with its own copy.
 * The card is the meeting room's door, with a FREE / YOURS sign hanging on it (animated by MeetingRoom.Reveal);
 * with `reveal="register"` it is a visitor pass instead, with a WELCOME stamp in place of the sign.
 */
function MeetingRoomSection({
  eyebrow = meetingRoomContent.eyebrow,
  headline = meetingRoomContent.headline,
  intro = meetingRoomContent.intro,
  tint = "blush",
  action,
  secondaryAction,
  reveal = "door",
  type,
  fullCard = false,
}: MeetingRoomProps) {
  const { card } = meetingRoomContent;
  const actions = card.actions.map((item, index) => {
    if (index === 0 && action) return { ...item, ...action };
    if (index === 1 && secondaryAction) {
      const { label, href, external } = secondaryAction;
      return { label, href, variant: item.variant, width: item.width, ...(external ? { external: true as const } : {}) };
    }
    return item;
  });

  return (
    <MeetingRoomReveal variant={reveal} id="meeting-room" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint={tint} />

      <Container className={`${DESKTOP_FIT} relative flex flex-col items-center gap-14 pt-20 pb-24 lg:min-h-[calc(560px*var(--hs))] lg:flex-row lg:items-start lg:justify-between lg:pt-[104px] lg:pb-16`}>
        <div data-meet="copy" className="w-full lg:w-[calc(600px*var(--hs))]">
          <Eyebrow data-meet="label">{eyebrow}</Eyebrow>
          <SectionHeading data-meet="heading" headline={headline} type={type?.heading} />
          <div data-meet="intro" className="mt-6 max-w-[calc(560px*var(--hs))]">
            {(typeof intro === "string" ? [intro] : intro).map((text, index) => (
              <BodyText key={index} type={type?.body} className={`${type ? "" : "lg:text-[19px] lg:leading-[30px]"} ${index > 0 ? "mt-4" : ""}`}>
                {text}
              </BodyText>
            ))}
          </div>
        </div>

        {/* 518 × 370, from y 90 of the section, tilted -1.2° */}
        <div data-meet="door" className={`relative w-full max-w-[518px] ${fullCard ? "max-lg:max-w-none" : ""} wide-zoom lg:-mt-3.5 lg:-mr-[2.8px] lg:w-[518px] lg:shrink-0`}>
          <div data-meet="card" className="relative rounded-[14px] px-6 pt-[45px] pb-10 drop-shadow-note sm:px-[41px] lg:min-h-[370px]" style={{ ...FILE_COVER, rotate: "-1.2deg" }}>
            {/* the cover's foil stitch, inset round the edge */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-[10px] border border-dashed border-[rgb(201_168_98/0.45)]" />
            <Tape data-meet="tape" width={90} rotate={1} className="-top-px left-[calc(50%-39.5px)]" />

            {reveal === "register" ? (
              /* the visitor pass's round WELCOME stamp, inked on (its --ring is the ink ring spreading as it lands) */
              <div data-meet="stamp" aria-hidden="true" className="absolute top-5 right-6 hidden size-[104px] sm:block" style={{ "--ring": 1, rotate: "-12deg" } as CSSProperties}>
                <span className="absolute inset-0 scale-[calc(1+var(--ring)*0.55)] rounded-full border-[3px] border-[#ff9b85] opacity-[calc(1-var(--ring))]" />
                <svg viewBox="0 0 104 104" className="size-full font-inter text-[#ff9b85] opacity-95">
                  <defs>
                    <path id="stamp-ring" d="M52 52 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
                  </defs>
                  <circle cx="52" cy="52" r="49" fill="none" stroke="currentColor" strokeWidth="3" />
                  <circle cx="52" cy="52" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <text fill="currentColor" fontSize="8" fontWeight="700" letterSpacing="1.3">
                    <textPath href="#stamp-ring">CREATIVE THINKS MEDIA · VISITOR ·</textPath>
                  </text>
                  <text x="52" y="50" textAnchor="middle" fill="currentColor" fontSize="12.5" fontWeight="800" letterSpacing="0.6">
                    WELCOME
                  </text>
                  <text x="52" y="63" textAnchor="middle" fill="currentColor" fontSize="7.5" fontWeight="700" letterSpacing="1.5">
                    SIGNED IN
                  </text>
                </svg>
              </div>
            ) : (
              /* the door sign on its string: FREE, flipping to YOURS */
              <div data-meet="sign" aria-hidden="true" className="absolute top-3.5 right-[30px] hidden w-[112px] flex-col items-center sm:flex">
                <span className="size-2.5 rounded-full bg-[#c9a472] shadow-[0_1px_2px_rgb(0_0_0/0.4)]" />
                <span className="h-5 w-px bg-board-cream/70" />
                <span data-meet="flip" className="relative block h-[54px] w-full">
                  <span data-meet="front" className="absolute inset-0 flex flex-col items-center justify-center rounded-md bg-[#fbf7ee] shadow-[0_3px_8px_rgb(0_0_0/0.25)]">
                    <span className="font-inter text-[8.5px] leading-[10px] font-bold tracking-[1.4px] text-terracotta-deep">MEETING ROOM</span>
                    <span className="text-[22px] leading-[26px] font-bold text-[#24303f]">FREE</span>
                  </span>
                  <span data-meet="back" className="invisible absolute inset-0 flex flex-col items-center justify-center rounded-md bg-[#c9a472] shadow-[0_3px_8px_rgb(0_0_0/0.25)]">
                    <span className="font-inter text-[8.5px] leading-[10px] font-bold tracking-[1.4px] text-[#3a3128]">THE SIGN SAYS</span>
                    <span className="text-[22px] leading-[26px] font-bold text-[#3a3128]">YOURS</span>
                  </span>
                </span>
              </div>
            )}

            <p data-meet="card-label" className="font-inter text-[13px] leading-[14.5px] font-bold tracking-[1.6px] text-board-cream">{card.label}</p>

            <p className="mt-[17.5px] text-[26px] leading-8 font-bold text-[#fbf7ee] sm:text-[30px] sm:leading-[38px]">
              {card.phones.map((phone, index) => (
                <Fragment key={phone.href}>
                  {index > 0 && <br />}
                  <a data-meet="write" href={phone.href} title={phone.text} className={`inline-block whitespace-nowrap ${CHALK_UNDERLINE}`}>
                    {phone.text}
                  </a>
                </Fragment>
              ))}
            </p>
            <p data-meet="write" className="mt-2 font-inter text-base leading-[25px] font-medium break-all text-[#e7e1d2] sm:text-[17px] sm:break-normal">
              <a href={card.email.href} title={card.email.text} className={CHALK_UNDERLINE}>
                {card.email.text}
              </a>
            </p>

            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
              {actions.map((action) => (
                <ButtonLink
                  key={action.label}
                  data-meet="action"
                  href={action.href} title={action.label}
                  variant={action.variant}
                  {...("external" in action ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  style={{ "--w": `${action.width}px` } as CSSProperties}
                  className="max-sm:w-full sm:min-w-(--w) sm:px-7"
                >
                  {action.label}
                </ButtonLink>
              ))}
            </div>

            <p data-meet="write" className="mt-9 font-instrument text-[22px] leading-[27px] font-bold text-board-cream">{card.address}</p>
          </div>
        </div>
      </Container>
    </MeetingRoomReveal>
  );
}

export default MeetingRoomSection;
