import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, paperColors, Pin } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { contactInfo, MAP_URL } from "../constants/contact.constants";
import ContactIcon, { type ContactKind } from "./ContactInfo.Icons";
import ContactInfoReveal from "./ContactInfo.Reveal";


/** The envelope doodle is filled with its card's paper. */
const PAPER_FILL = { yellow: "fill-note-yellow", pink: "fill-note-pink", green: "fill-note-green" } as Record<string, string>;

/** Where each line of a card goes: the map, a call to that number, a new email. */
function lineHref(kind: ContactKind, line: string) {
  if (kind === "call") return `tel:${line.replace(/\s+/g, "")}`;
  if (kind === "email") return `mailto:${line}`;
  return MAP_URL;
}

/** A link whose underline is drawn in from the left on hover (desktop + mouse). */
const DRAWN_UNDERLINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-300 lg:pointer-fine:hover:bg-[length:100%_1.5px]";

/**
 * 02 · Contact info (Figma 316:2086): visit, call or write, each on a pinned
 * paper card with a hand-inked doodle and a hand-written link at the foot.
 *
 * Scrolling in (ContactInfo.Reveal): pins drop, the cards swing down from them,
 * the doodles are inked on and the links written across. Hovering a card (on a
 * desktop with a mouse): it swings straight on its pin and lifts off the wall,
 * the pin presses in, its doodle comes alive (the map pin hops, the phone
 * rings, the envelope opens) and the link's arrow nudges forward. Every line
 * is a link too: the address opens the map, each number calls, the email
 * address writes.
 */
function ContactInfoSection() {
  const { eyebrow, headline, cards } = contactInfo;

  return (
    <ContactInfoReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-[calc(620px*var(--hs))] lg:pt-[94px] lg:pb-0`}>
        <Eyebrow data-ci-eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading data-ci-title headline={headline} className="lg:max-w-[calc(800px*var(--hs))]" />

        <ul data-ci-list className="mt-14 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:mt-[56px] lg:grid-cols-[repeat(3,calc(396px*var(--hs)))] lg:justify-between">
          {cards.map((card) => {
            const [label, arrow] = splitArrow(card.link.label);
            return (
              // on tablets (2 columns) the email card is left alone on the second row: it takes the full width there
              <li key={card.title} data-ci-item className={cn("group/card relative wide-zoom lg:w-[396px]", card.kind === "email" && "md:max-lg:col-span-2")}>
                <div data-ci-card>
                  <div
                    className={cn(
                      "relative flex min-h-[250px] origin-top flex-col rounded-[4px] px-7 pt-7 pb-6 shadow-[0_10px_24px_rgb(61_41_20/0.13)] [rotate:var(--r)]",
                      "transition-[rotate,scale,box-shadow] duration-700 ease-[cubic-bezier(.3,1.7,.45,1)]",
                      `lg:pointer-fine:group-hover/card:scale-[1.025] lg:pointer-fine:group-hover/card:shadow-[0_26px_44px_rgb(61_41_20/0.2)] lg:pointer-fine:group-hover/card:[rotate:0deg]`,
                      paperColors[card.color],
                    )}
                    style={{ "--r": `${card.rotate}deg` } as CSSProperties}
                  >
                    <ContactIcon kind={card.kind} paper={PAPER_FILL[card.color] ?? "fill-white"} className="absolute top-6 right-6 size-[52px]" />

                    <p data-ci-text className="pr-16 font-typewriter text-xs leading-[13.5px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">
                      {card.label}
                    </p>
                    <h3 data-ci-text className="mt-2.5 pr-16 text-[28px] leading-[34.2px] font-bold text-ink-warm">
                      {card.title}
                    </h3>
                    <address data-ci-text className="mt-3.5 font-inter text-[17px] leading-[26px] font-semibold break-words text-[#4d4640] not-italic">
                      {card.lines.map((line) => (
                        <span key={line} className="block">
                          <a
                            href={lineHref(card.kind, line)} title={line}
                            {...(card.kind === "visit" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className={cn(DRAWN_UNDERLINE, "transition-[background-size,color] lg:pointer-fine:hover:text-terracotta-deep")}
                          >
                            {line}
                          </a>
                        </span>
                      ))}
                    </address>
                    <a
                      data-ci-link
                      href={card.link.href} title={label}
                      {...(card.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`${HANDWRITING} mt-auto self-start pt-6 text-2xl leading-[30.2px] font-bold text-terracotta-deep`}
                    >
                      <span className={DRAWN_UNDERLINE}>{label}</span>
                      {arrow && (
                        <span aria-hidden="true" className={cn("ml-1.5 inline-block", `lg:pointer-fine:group-hover/card:animate-[ci-nudge_0.9s_ease-in-out_infinite]`)}>
                          {arrow}
                        </span>
                      )}
                    </a>
                  </div>
                </div>
                <Pin
                  data-ci-pin
                  color={card.pin}
                  className={cn("-top-px left-[calc(50%-7px)] transition-[scale,translate] duration-300", `lg:pointer-fine:group-hover/card:translate-y-px lg:pointer-fine:group-hover/card:scale-[0.86]`)}
                />
              </li>
            );
          })}
        </ul>
      </Container>
    </ContactInfoReveal>
  );
}

/** "Get directions →" → ["Get directions", "→"], so the arrow can move on its own. */
function splitArrow(text: string): [string, string] {
  const m = text.match(/^(.*?)\s*(→)$/);
  return m ? [m[1], m[2]] : [text, ""];
}

export default ContactInfoSection;
