import Image from "next/image";
import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { cn } from "@/lib/utils/cn";
import { PaperWall, Pin, Tape } from "../components/Paper";
import { BodyText, Eyebrow, HeadlineText, SECTION_HEADING_TYPE } from "../components/SectionIntro";
import { foundersContent, type Leader } from "./founders.data";
import FoundersReveal from "./Founders.Reveal";

/** The press photos: black and white until hovered on desktop; in plain colour on phones, tablets and any touch screen (nothing to hover). */
const PRESS_PHOTO =
  "object-cover contrast-[1.15] grayscale transition-[filter,scale] duration-700 group-hover/photo:scale-[1.03] group-hover/photo:contrast-100 group-hover/photo:grayscale-0 max-lg:contrast-100 max-lg:grayscale-0 pointer-coarse:contrast-100 pointer-coarse:grayscale-0";
/** The newsprint over them (halftone dots, warm cast): desktop only, lifted on hover. */
const PRESS_INK = "absolute inset-0 transition-opacity duration-700 group-hover/photo:opacity-0 max-lg:hidden pointer-coarse:hidden";

/**
 * The founders, as the front page of "The CTM Times": a newspaper laid on the
 * desk with a masthead, a ticker of the agency's numbers and two feature
 * stories (Ritesh Malik, founder; Satvinder Kaur, co-founder) and Nishi Malik (COO)
 * below the fold, each with a
 * halftone press photo taped on, a drop cap, a pull quote and a phrase ringed
 * in red marker. Desktop: the two stories side by side, split by a column
 * rule; phones: two clippings, one under the other.
 *
 * Motion lives in FoundersReveal (the paper slides on, the masthead prints,
 * headlines rise, the photos develop and swing under their tape...).
 */
function FoundersSection() {
  const { eyebrow, headline, intro, masthead, ticker, founders, leadershipDesk } = foundersContent;

  return (
    <FoundersReveal id="founders" aria-labelledby="founders-title" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className="relative pt-20 pb-24 lg:pt-[96px] lg:pb-[120px]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,calc(620px*var(--hs)))_minmax(0,calc(460px*var(--hs)))] lg:items-end lg:justify-between">
          <div>
            <Eyebrow data-fd-head="">{eyebrow}</Eyebrow>
            <h2
              id="founders-title"
              data-fd-title=""
              className={`mt-[9px] ${SECTION_HEADING_TYPE} text-ink-soft`}
            >
              <HeadlineText headline={headline} titleCase />
            </h2>
          </div>
          <BodyText data-fd-head="" className="lg:mb-1.5">
            {intro}
          </BodyText>
        </div>

        {/* the newspaper on the desk */}
        <div className="relative mt-12 lg:mt-16">
          <div aria-hidden="true" data-fd-under="" className="absolute inset-0 translate-x-2 translate-y-3 rotate-[1.2deg] rounded-[3px] bg-[#e9dfcb] shadow-[0_10px_24px_rgb(61_41_20/0.12)]" />
          {/* the sheet itself stays square: a rotated sheet draws all its text off the pixel grid, blurred (the tilt is the sheet under it) */}
          <article
            data-fd-paper=""
            className="relative overflow-hidden rounded-[3px] bg-[#f8f3e7] px-4 pt-6 pb-8 text-[#26221d] shadow-[0_22px_50px_rgb(61_41_20/0.2)] sm:px-8 sm:pt-8 lg:px-12 lg:pt-10 lg:pb-12"
          >
            <PaperGrain className="opacity-35" />
            {/* the paper's folded corner and a coffee ring someone left on it */}
            <span aria-hidden="true" className="absolute top-0 right-0 size-12 bg-[linear-gradient(225deg,#e8dcc4_0_50%,transparent_50%)] shadow-[-2px_2px_4px_rgb(61_41_20/0.12)] sm:size-16" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[6%] bottom-[5%] size-28 rounded-full border-[6px] border-[#b98a5a]/15 [mask-image:conic-gradient(#000_0_78%,transparent_80%_86%,#000_90%)] sm:size-36"
            />

            {/* masthead */}
            <header className="relative text-center">
              <div data-fd-rule="" className="flex items-center justify-between gap-3 border-y border-[#26221d] py-1.5 font-typewriter text-[9.5px] font-bold tracking-[1.2px] uppercase sm:text-[11px]">
                <span>{masthead.left}</span>
                <span className="hidden sm:inline">Noida · Delhi NCR</span>
                <span>{masthead.right}</span>
              </div>
              <p
                data-fd-mast=""
                aria-label={masthead.title}
                className="mt-3 font-serif-roman text-[44px] leading-[1] tracking-[-1px] sm:mt-4 sm:text-[76px] lg:text-[104px] lg:tracking-[-2px]"
              >
                {[...masthead.title].map((ch, i) => (
                  <span key={i} aria-hidden="true" data-fd-letter="" className="inline-block whitespace-pre">
                    {ch}
                  </span>
                ))}
              </p>
              <p data-fd-rule="" className="mt-2 font-serif-italic text-[15px] text-[#4a4239] sm:text-[18px]">
                {masthead.dateline}
              </p>
              <div data-fd-rule="" aria-hidden="true" className="mt-3 h-[5px] border-y border-[#26221d] sm:mt-4" />
            </header>

            {/* ticker of numbers */}
            <ul data-fd-ticker="" className="relative mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-dashed border-[#9d9282] pb-3 font-typewriter text-[11px] font-bold tracking-[1px] text-[#4a4239] uppercase sm:gap-x-6 sm:text-[12px]">
              {ticker.map((item, i) => (
                <li key={item} className="flex items-center gap-4 sm:gap-6">
                  {i > 0 && <span aria-hidden="true" className="text-brand-red">✦</span>}
                  {item}
                </li>
              ))}
            </ul>

            {/* the two feature stories */}
            <div className="relative mt-8 grid gap-12 lg:mt-10 lg:grid-cols-2 lg:gap-0">
              <span aria-hidden="true" className="absolute top-0 bottom-0 left-1/2 hidden w-px bg-[#26221d]/70 lg:block" />
              {founders.map((founder, i) => (
                <Story key={founder.number} founder={founder} side={i === 0 ? "left" : "right"} />
              ))}
            </div>

            <Desk leader={leadershipDesk} />

            <p data-fd-rule="" className="relative mt-10 border-t border-[#26221d] pt-2 text-center font-typewriter text-[10px] font-bold tracking-[1.4px] text-[#6b6156] uppercase sm:text-[11px]">
              Printed with care on the 7th floor · Corporate Park, Sector 142, Noida · Best or nothing
            </p>
          </article>
          <Tape width={96} rotate={-4} className="-top-2.5 left-[8%] z-10" />
          <Tape width={96} rotate={5} className="-top-2.5 right-[10%] z-10" />
        </div>
      </Container>
    </FoundersReveal>
  );
}

/** One feature story: kicker, headline, byline, press photo, body in columns and a pull quote. */
function Story({ founder, side }: { founder: Leader; side: "left" | "right" }) {
  const landscape = founder.photo.width > founder.photo.height;
  return (
    <section
      data-fd-story=""
      aria-labelledby={`founder-${founder.number}`}
      className={cn("relative min-w-0", side === "left" ? "lg:pr-10 xl:pr-12" : "lg:pl-10 xl:pl-12")}
    >
      <p data-fd-kicker="" className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[1.6px] text-brand-red uppercase">
        <span className="rounded-[2px] bg-brand-red px-1.5 py-0.5 text-white">{founder.number}</span>
        {founder.kicker}
      </p>
      <h3
        id={`founder-${founder.number}`}
        data-fd-headline=""
        className="mt-3 font-serif-roman text-[34px] leading-[1.02] tracking-[-0.6px] sm:text-[46px] lg:text-[44px] xl:text-[50px]"
      >
        {founder.headline.before}
        <span className="font-serif-italic text-brand-red">{founder.headline.highlight}</span>
        {founder.headline.after}
      </h3>

      <div data-fd-byline="" className="mt-4 border-y border-[#26221d]/80 py-2">
        {founder.aka && <p className="font-serif-italic text-[14px] text-[#6b6156]">{founder.aka}</p>}
        <p className="text-[19px] leading-6 font-bold tracking-[-0.2px] sm:text-[21px]">{founder.name}</p>
        <p className="mt-0.5 font-typewriter text-[10.5px] font-bold tracking-[1px] text-[#4a4239] uppercase sm:text-[11px]">{founder.role}</p>
      </div>

      {/* the press photo, taped onto the page */}
      <figure data-fd-photo="" className="group/photo relative mx-auto mt-7 w-[92%] sm:w-[82%] lg:w-[94%]">
        <div className={cn("relative bg-white p-2 pb-9 shadow-[0_12px_28px_rgb(61_41_20/0.22)] transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/photo:-translate-y-1.5 group-hover/photo:rotate-0 group-hover/photo:shadow-[0_22px_40px_rgb(61_41_20/0.28)] sm:p-2.5 sm:pb-10", side === "left" ? "-rotate-[1.6deg]" : "rotate-[1.4deg]")}>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#ddd5c6]">
            <Image
              src={founder.photo}
              alt={founder.alt} title={founder.alt}
              fill
              sizes="(min-width: 1024px) 520px, 90vw"
              placeholder="blur"
              className={PRESS_PHOTO}
              style={{ objectPosition: founder.focus }}
            />
            {/* newsprint halftone dots and a warm paper cast, lifted on hover */}
            <span aria-hidden="true" className={cn(PRESS_INK, "bg-[radial-gradient(circle,rgb(38_34_29/0.32)_0.9px,transparent_1.3px)] bg-size-[4px_4px] mix-blend-multiply")} />
            <span aria-hidden="true" className={cn(PRESS_INK, "bg-[#f3e2c2] mix-blend-multiply")} />
            {/* the print developing (animated away on entrance) */}
            <span aria-hidden="true" data-fd-develop="" className="absolute inset-0 bg-[#f8f3e7] opacity-0" />
          </div>
          <figcaption className="absolute right-2.5 bottom-2.5 left-2.5 truncate font-typewriter text-[10px] font-bold tracking-[0.2px] sm:tracking-[0.8px] text-[#4a4239] uppercase sm:bottom-3 sm:text-[11px]">
            {founder.caption}
          </figcaption>
        </div>
        <Tape data-fd-tape="" width={landscape ? 84 : 76} rotate={side === "left" ? -6 : 5} className="-top-2.5 left-[calc(50%-42px)] z-10" />
        <Pin color={side === "left" ? "red" : "navy"} className={side === "left" ? "-top-1 -right-1" : "-top-1 -left-1"} />
      </figure>

      {/* the story, set in columns with a drop cap */}
      <div data-fd-body="" className="mt-8 font-serif-roman text-[17.5px] leading-[27px] text-[#2f2922] sm:text-[18px] sm:leading-[28px] [&>p+p]:mt-3">
        {founder.paragraphs.map((text, i) => (
          <p
            key={i}
            data-fd-para=""
            className={cn(
              "break-inside-avoid-column text-pretty",
              i === 0 && "first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:font-serif-roman first-letter:text-[64px] first-letter:leading-[50px] first-letter:text-brand-red",
            )}
          >
            <Circled text={text} phrase={founder.circled} />
          </p>
        ))}
      </div>

      {/* pull quote */}
      {founder.quote && (
      <blockquote data-fd-quote="" className="relative mt-8 border-y-2 border-[#26221d] py-5 text-center">
        <span aria-hidden="true" className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#f8f3e7] px-2 font-serif-roman text-[44px] leading-[1] text-brand-red">
          “
        </span>
        <p className="font-serif-italic text-[23px] leading-[30px] max-lg:text-balance sm:text-[26px] sm:leading-[33px]">
          <span data-fd-mark="" className="bg-[linear-gradient(transparent_58%,rgb(253_224_110/0.85)_58%_92%,transparent_92%)] bg-no-repeat [background-size:var(--mark,100%)_100%] box-decoration-clone">
            {founder.quote}
          </span>
        </p>
        <footer className="mt-2 font-typewriter text-[11px] font-bold tracking-[1.3px] text-[#6b6156] uppercase">— {founder.name}</footer>
      </blockquote>
      )}
    </section>
  );
}

/**
 * The third story, below the fold: a small square mugshot (the photo is only
 * 400 px, so it is printed column-width), the story in columns and a boxed
 * "at a glance" panel. xl: three columns in a row; lg to xl: the panel goes under the mugshot
 * and the story takes the rest of the width beside both; tablets: mugshot beside the story,
 * panel under both; phones: stacked.
 */
function Desk({ leader }: { leader: Leader }) {
  return (
    <section data-fd-story="" data-fd-desk="" aria-labelledby={`founder-${leader.number}`} className="relative mt-12 lg:mt-14">
      {/* the fold */}
      <div data-fd-rule="" aria-hidden="true" className="flex items-center gap-3">
        <span className="h-[5px] flex-1 border-y border-[#26221d]" />
        <span className="font-typewriter text-[10.5px] font-bold tracking-[1.6px] text-[#6b6156] uppercase">Below the fold</span>
        <span className="h-[5px] flex-1 border-y border-[#26221d]" />
      </div>

      <div className="mt-7 grid gap-8 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-8 xl:grid-cols-[210px_minmax(0,1fr)_250px] xl:grid-rows-1 xl:gap-10">
        {/* mugshot */}
        <figure data-fd-photo="" className="group/photo relative mx-auto w-[180px] md:mx-0 md:w-full lg:col-start-1 lg:row-start-1">
          <div className="relative -rotate-[1.2deg] bg-white p-2 pb-8 shadow-[0_10px_22px_rgb(61_41_20/0.22)] transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/photo:-translate-y-1 group-hover/photo:rotate-0 group-hover/photo:shadow-[0_18px_34px_rgb(61_41_20/0.28)]">
            <div className="relative aspect-square overflow-hidden bg-[#ddd5c6]">
              <Image
                src={leader.photo}
                alt={leader.alt} title={leader.alt}
                fill
                sizes="210px"
                placeholder="blur"
                className={PRESS_PHOTO}
                style={{ objectPosition: leader.focus }}
              />
              <span aria-hidden="true" className={cn(PRESS_INK, "bg-[radial-gradient(circle,rgb(38_34_29/0.32)_0.9px,transparent_1.3px)] bg-size-[4px_4px] mix-blend-multiply")} />
              <span aria-hidden="true" className={cn(PRESS_INK, "bg-[#f3e2c2] mix-blend-multiply")} />
              <span aria-hidden="true" data-fd-develop="" className="absolute inset-0 bg-[#f8f3e7] opacity-0" />
            </div>
            <figcaption className="absolute right-2 bottom-2 left-2 truncate font-typewriter text-[10px] font-bold tracking-[0.8px] text-[#4a4239] uppercase">
              {leader.caption}
            </figcaption>
          </div>
          <Tape data-fd-tape="" width={64} rotate={4} className="-top-2.5 left-[calc(50%-32px)] z-10" />
        </figure>

        {/* story (lg to xl: beside the mugshot and the panel under it) */}
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:row-span-1">
          <p data-fd-kicker="" className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[1.6px] text-brand-red uppercase">
            <span className="rounded-[2px] bg-brand-red px-1.5 py-0.5 text-white">{leader.number}</span>
            {leader.kicker}
          </p>
          <h3 id={`founder-${leader.number}`} data-fd-headline="" className="mt-3 font-serif-roman text-[32px] leading-[1.04] tracking-[-0.5px] sm:text-[40px]">
            {leader.headline.before}
            <span className="font-serif-italic text-brand-red">{leader.headline.highlight}</span>
            {leader.headline.after}
          </h3>
          <div data-fd-byline="" className="mt-3 border-y border-[#26221d]/80 py-2">
            <p className="text-[19px] leading-6 font-bold tracking-[-0.2px] sm:text-[21px]">{leader.name}</p>
            <p className="mt-0.5 font-typewriter text-[10.5px] font-bold tracking-[1px] text-[#4a4239] uppercase sm:text-[11px]">{leader.role}</p>
          </div>
          {/* lg to xl: one column, a size up, so the story runs down beside the mugshot and the panel under it */}
          <div data-fd-body="" className="mt-5 gap-6 font-serif-roman text-[17px] leading-[26px] text-[#2f2922] sm:columns-2 lg:max-xl:columns-1 lg:max-xl:text-[19px] lg:max-xl:leading-[31px] [&>p+p]:mt-3">
            {leader.paragraphs.map((text, i) => (
              <p
                key={i}
                data-fd-para=""
                className={cn(
                  "break-inside-avoid-column text-pretty",
                  i === 0 && "first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:font-serif-roman first-letter:text-[60px] first-letter:leading-[48px] first-letter:text-brand-red",
                )}
              >
                <Circled text={text} phrase={leader.circled} />
              </p>
            ))}
          </div>
        </div>

        {/* at a glance */}
        {leader.facts && (
          <aside data-fd-quote="" aria-label={`${leader.name} at a glance`} className="relative self-start border-2 border-[#26221d] bg-[#f3ebda] p-5 md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2 xl:col-start-3 xl:row-start-1">
            <p className="border-b border-[#26221d] pb-2 font-typewriter text-[11px] font-bold tracking-[1.6px] text-brand-red uppercase">At a glance</p>
            <dl className="mt-1 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
              {leader.facts.map((f) => (
                <div key={f.label} className="border-b border-dashed border-[#9d9282] py-2.5 last:border-b-0 sm:max-lg:[&:nth-last-child(2)]:border-b-0">
                  <dt className="font-typewriter text-[10px] font-bold tracking-[1.3px] text-[#6b6156] uppercase">{f.label}</dt>
                  <dd className="mt-0.5 font-serif-roman text-[18px] leading-[23px]">{f.value}</dd>
                </div>
              ))}
            </dl>
            <Pin color="terracotta" className="-top-1.5 left-1/2 -translate-x-1/2" />
          </aside>
        )}
      </div>
    </section>
  );
}

/**
 * The paragraph's text with `phrase` (if it's in there) ringed in red marker. The ring needs its
 * words on one line; on phones a long phrase would leave a gap before it, so there it wraps with
 * the text and only its last two words are ringed.
 */
function Circled({ text, phrase }: { text: string; phrase: string }): ReactNode {
  const at = text.indexOf(phrase);
  if (at < 0) return text;
  const words = phrase.split(" ");
  const ringed = words.length > 3 ? words.slice(-2).join(" ") : phrase;
  return (
    <>
      {text.slice(0, at)}
      <span className="sm:relative sm:whitespace-nowrap">
        {phrase.slice(0, phrase.length - ringed.length)}
        <span className="whitespace-nowrap max-sm:relative">
          {ringed}
          <svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" className="pointer-events-none absolute -top-1.5 -left-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] overflow-visible max-sm:-left-[9px] max-sm:w-[calc(100%+18px)]">
            <path
              data-fd-ring=""
              pathLength={1}
              d="M14 34 C 12 12, 70 4, 110 6 C 160 8, 196 18, 192 34 C 188 52, 130 58, 86 56 C 40 54, 6 46, 10 30 C 13 20, 30 12, 52 10"
              fill="none"
              stroke="#e53926"
              strokeWidth="3.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="1"
              strokeDashoffset="0"
            />
          </svg>
        </span>
      </span>
      {text.slice(at + phrase.length)}
    </>
  );
}

export default FoundersSection;
