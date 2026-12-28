"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { useScrollReveal } from "@/lib/animations/scrollReveal";
import { footerContent } from "@/config/footer";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils/cn";
import ctmLogo from "@/public/images/website/brand/ctm-logo.png";
import { FooterWalker } from "./Footer.Walker";
import { GIRL } from "./Footer.Girl.data";
import { FooterHoverNote } from "./Footer.HoverNote";
import { SCENE_LINES, useFooterScene } from "./Footer.Scene";
import { FooterPlant } from "./Footer.Plant";

const ART = "/images/website/footer/board";

/** The pins' and tags' colours: the logo's four. */
const RED = "#a9472b";
const BLUE = "#1f57a5";
const ORANGE = "#f28a3a";
const GREEN = "#17733f";

/** A round push pin, lit from the top left, casting a little shadow on the paper. */
function Pin({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ "--pin": color } as CSSProperties}
      className={cn(
        "absolute z-10 size-[14px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_34%_30%,rgba(255,255,255,0.85)_0_1.5px,transparent_2.5px),radial-gradient(circle_at_40%_35%,color-mix(in_srgb,var(--pin),white_22%),var(--pin)_55%,color-mix(in_srgb,var(--pin),black_28%))] shadow-[1px_2px_2px_rgba(40,25,10,0.35)]",
        className
      )}
    />
  );
}

type NoteProps = {
  /** Tilt, in degrees (clockwise). */
  tilt: number;
  /** The yellow paper (the contact note), else white. */
  cream?: boolean;
  delay?: number;
  className?: string;
  children: ReactNode;
};

/**
 * A sheet of paper pinned to the cork: a slight tilt and a soft shadow. It
 * straightens and lifts a little when hovered. (The tilt is the CSS `rotate`
 * property, so the entrance, which animates `transform`, leaves it alone.)
 */
function Note({ tilt, cream, delay = 0, className, children }: NoteProps) {
  return (
    <div
      data-sr="drop"
      data-sr-delay={delay}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      className={cn(
        "relative rotate-(--tilt) shadow-[0_1px_1px_rgba(60,40,20,0.16),2px_7px_12px_-4px_rgba(60,40,20,0.38)] transition-[rotate,translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:rotate-0 hover:shadow-[0_2px_2px_rgba(60,40,20,0.14),3px_14px_20px_-6px_rgba(60,40,20,0.42)]",
        cream ? "bg-[#fcf3d5]" : "bg-[#f8f4ec]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** "Call us on", "Mail us on", "Visit": handwritten, in the brand red, after a small line icon. */
function ScriptLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="flex items-center gap-[9px] font-caveat text-[21px] leading-none font-bold text-[#a9472b]">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] lg:size-[13px]">
        {icon}
      </svg>
      {children}
    </p>
  );
}

const ICONS = {
  phone: <path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
};

/** One way to reach us on the contact note (call, mail, visit). */
function ContactItem({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

/** The contact note: our numbers, email and address, on yellow paper held up by a strip of tape. On tablets (sm to lg) two columns: the email under the numbers, the address to their right. */
function ContactNote({ className }: { className?: string }) {
  const { call, mail, visit } = footerContent.contact;
  const value = "font-instrument text-[15.5px] leading-[25px] text-[#2a231d] transition-colors hover:text-[#a9472b]";
  return (
    <Note tilt={1} cream delay={0.15} className={cn("pt-[27px] pr-6 pb-4 pl-[22px] sm:max-lg:grid sm:max-lg:grid-cols-[minmax(max-content,1fr)_1fr] sm:max-lg:gap-x-6 sm:max-lg:gap-y-3 sm:max-lg:pb-5", className)}>
      {/* the tape */}
      <span aria-hidden="true" className="absolute -top-[16px] left-1/2 h-[22px] w-[90px] -translate-x-1/2 -rotate-3 bg-[rgba(214,192,152,0.82)] shadow-[0_1px_1px_rgba(90,60,20,0.12)]" />
      <ContactItem>
        <ScriptLabel icon={ICONS.phone}>{call.label}</ScriptLabel>
        <ul className="mt-[2px]">
          {call.numbers.map((n) => (
            <li key={n.href}>
              <a href={n.href} title={n.text} data-note={`call::${n.text}`} className={cn(value, "whitespace-nowrap")}>
                {n.text}
              </a>
            </li>
          ))}
        </ul>
      </ContactItem>
      <ContactItem className="mt-[12px] sm:max-lg:mt-0">
        <ScriptLabel icon={ICONS.mail}>{mail.label}</ScriptLabel>
        <a href={`mailto:${mail.email}`} title={mail.email} data-note={`mail::${mail.email}`} className={cn(value, "mt-[3px] block [overflow-wrap:anywhere] sm:whitespace-nowrap")}>
          {/* on a narrow phone the address breaks after the @, not mid-word; from sm it stays on one line */}
          {mail.email.split("@")[0]}@<wbr />
          {mail.email.split("@").slice(1).join("@")}
        </a>
      </ContactItem>
      <ContactItem className="mt-[11px] sm:max-lg:col-start-2 sm:max-lg:row-span-2 sm:max-lg:row-start-1 sm:max-lg:mt-0">
        <ScriptLabel icon={ICONS.pin}>{visit.label}</ScriptLabel>
        <a href={visit.mapUrl} title={visit.lines.join(" ")} target="_blank" rel="noopener noreferrer" data-note="map::visit" className={cn(value, "mt-[4px] block leading-[22px]")}>
          {visit.lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </a>
      </ContactItem>
    </Note>
  );
}

/** The social glyphs, line-drawn, on 24 × 24. */
const SOCIAL_GLYPHS: Record<string, ReactNode> = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2.3">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.9" />
      <circle cx="17.3" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </g>
  ),
  LinkedIn: (
    <path
      fill="currentColor"
      d="M6.9 5a1.95 1.95 0 1 1-3.9 0 1.95 1.95 0 0 1 3.9 0ZM7 8.5H3V21h4V8.5Zm6.3 0H9.3V21h4v-6.6c0-3.6 4.8-4 4.8 0V21h3.9v-7.9c0-6.2-7-6-8.7-2.9l.1-1.7Z"
    />
  ),
  YouTube: (
    <g>
      <rect x="2.8" y="5.6" width="18.4" height="12.8" rx="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M10.1 9.1v5.8l5-2.9-5-2.9Z" fill="currentColor" />
    </g>
  ),
  Facebook: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      d="M10.4 21V13.4H8V10.2h2.4V7.6c0-2.5 1.4-4 4-4 1 0 1.9.1 2.2.2v2.8h-1.5c-1.2 0-1.5.6-1.5 1.5v2.1h2.9l-.4 3.2h-2.5V21h-3.2Z"
    />
  ),
  "X (Twitter)": (
    <path
      fill="currentColor"
      d="M17.7 3.1h3l-6.6 7.5 7.7 10.2h-6l-4.7-6.2-5.4 6.2H2.6l7-8L2.3 3.1h6.2l4.2 5.6 5-5.6Zm-1 15.9h1.6L7.6 4.8H5.8L16.7 19Z"
    />
  ),
};

/** Each tile is cut by hand: a slightly different eight-sided shape, colour and glyph colour. */
const TILES: Record<string, { bg: string; ink: string; clip: string }> = {
  Instagram: { bg: ORANGE, ink: "#2b2420", clip: "polygon(9% 2%,92% 7%,100% 45%,94% 96%,5% 95%,0% 47%)" },
  LinkedIn: { bg: BLUE, ink: "#ffffff", clip: "polygon(8% 4%,90% 2%,100% 47%,93% 97%,7% 99%,0% 51%)" },
  YouTube: { bg: RED, ink: "#ffffff", clip: "polygon(7% 3%,91% 1%,100% 48%,95% 98%,6% 96%,0% 46%)" },
  Facebook: { bg: GREEN, ink: "#ffffff", clip: "polygon(9% 4%,93% 1%,100% 50%,94% 97%,6% 99%,0% 47%)" },
  "X (Twitter)": { bg: "#f4c232", ink: "#2b2420", clip: "polygon(7% 3%,92% 5%,100% 48%,93% 97%,8% 96%,0% 50%)" },
};

/** "Find us online": the studio's channels, each a paper-cut tile with its name and "follow us". */
function SocialNote({ className }: { className?: string }) {
  return (
    <Note tilt={0.8} delay={0.1} className={cn("px-4 pt-[18px] pb-5 sm:px-[15px] lg:pt-[19px]", className)}>
      <Pin color={BLUE} className="top-[-6px] left-1/2" />
      <h2 className="px-[11px] font-caveat text-[24px] leading-none font-bold text-[#a9472b]">{footerContent.findUs}</h2>
      <ul className="mt-[13px] flex flex-wrap justify-center gap-y-6 sm:mt-[12px] sm:gap-y-5 lg:grid lg:grid-cols-[repeat(5,92px)]">
        {footerContent.social.map(({ label, href }) => {
          const tile = TILES[label];
          return (
            <li key={label} className="flex w-1/3 justify-center px-1.5 sm:w-1/5 lg:w-auto lg:px-0">
              <a href={href} title={label} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${footerContent.followUs}`} data-note={`social::${label}`} className="group flex flex-col items-center text-center">
                {/* the tile, on its paper shadow */}
                <span className="relative block size-[38px] transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:-rotate-3 lg:size-[42px]">
                  <span aria-hidden="true" className="absolute inset-0 translate-y-[2px] bg-[#d5c6ad]" style={{ clipPath: tile.clip }} />
                  <span className="absolute inset-0 flex items-center justify-center" style={{ clipPath: tile.clip, background: tile.bg, color: tile.ink }}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[21px] lg:size-[23px]">
                      {SOCIAL_GLYPHS[label]}
                    </svg>
                  </span>
                </span>
                <span className="mt-[7px] font-instrument text-[13px] leading-[18px] font-semibold whitespace-nowrap text-[#2a231d] lg:text-[14px]">{label}</span>
                <span className="mt-[5px] font-typewriter text-[11px] leading-[14px] text-[#6d625a] lg:text-[12px]">{footerContent.followUs}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Note>
  );
}

/** A note of links (Company, Services, Read and listen): a typed heading by a coloured tag, the links under it. A heading with `href` links to its page (Services → /services). */
function LinkNote({ heading, href, links, color, tilt, delay, wide, compact, className }: { heading: string; href?: string; links: readonly string[]; color: string; tilt: number; delay: number; wide?: boolean; compact?: boolean; className?: string }) {
  return (
    <Note tilt={tilt} delay={delay} className={cn("pt-6 pr-2 pb-[18px] pl-3.5 sm:pt-[27px] sm:pr-3 sm:pb-[22px] sm:pl-[19px]", compact && "lg:pr-4 lg:pb-2.5 lg:pl-3.5", className)}>
      <Pin color={color} className="top-[-5px] left-1/2" />
      <h2 className="flex items-center gap-[8px] font-typewriter text-[12.5px] leading-[18px] font-bold tracking-[0.11em] text-[#a9472b] uppercase sm:whitespace-nowrap">
        <span aria-hidden="true" className="size-[11px] shrink-0 -rotate-6" style={{ background: color }} />
        {href ? (
          <Link href={href} title={heading} className="transition-colors hover:text-[#2a231d]">
            {heading}
          </Link>
        ) : (
          heading
        )}
      </h2>
      {/* below lg the note across the board (Services) lists its links two across where there's room */}
      <ul className={cn("mt-2 sm:mt-[10px]", wide && "max-lg:grid max-lg:gap-x-5 min-[480px]:max-lg:grid-cols-2")}>
        {links.map((label) => {
          const to = footerContent.linkHrefs[label];
          const props = {
            href: to,
            "data-note": `${heading}::${label}`,
            className: cn(
              // phones: a long name wraps onto a second line rather than running off the note
              "inline-block py-[4px] font-instrument text-[13px] leading-[20px] text-[#2a231d] transition-colors hover:text-[#a9472b] min-[400px]:text-[14px] sm:py-0 sm:text-[15.5px] sm:leading-[30px] sm:whitespace-nowrap",
              compact && "lg:text-[13px] lg:leading-[22px]"
            ),
          };
          // the company film (YouTube) and profile (PDF) aren't pages of the site: a new tab, no prefetch
          const newTab = to.startsWith("http") || to.endsWith(".pdf");
          return (
            <li key={label}>
              {newTab ? (
                <a title={label} {...props} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ) : (
                <Link title={label} {...props}>{label}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </Note>
  );
}

const LINK_NOTES = [
  { color: BLUE, tilt: 1.2 },
  { color: ORANGE, tilt: -0.9 },
  { color: GREEN, tilt: 0.6 },
] as const;

/**
 * The cork board in its wooden frame, with every note pinned to it.
 *  - lg+: as in the design, each note where it was pinned (the cork is 944 × 524);
 *  - sm–md: the logo hung alone in the centre, the contact note across under it
 *    (call and mail on the left, visit on the right), "Find us online" across,
 *    then the three link notes;
 *  - phones: one note under another, the link notes two across (the third
 *    across the board, its links in two columns).
 * On desktops (lg+) a hovered link gets a note written out beside it (FooterHoverNote).
 */
function Board() {
  const { columns } = footerContent;
  const cork = useRef<HTMLDivElement>(null);
  return (
    <div
      data-sr="rise"
      className="relative mx-auto w-full max-w-[979px] rounded-[2px] bg-[#a17749] p-3 shadow-[inset_0_0_0_1px_rgba(90,55,20,0.25),0_10px_14px_-4px_rgba(70,45,20,0.35)] sm:p-[18px] xl:absolute xl:top-[88px] xl:left-[calc(50%-490px)] xl:wide-zoom"
    >
      <div ref={cork} className="relative grid grid-cols-2 gap-x-3 gap-y-9 bg-[#c4a476] bg-[url(/images/website/footer/board/cork.webp)] bg-size-[320px] px-3 pt-8 pb-9 shadow-[inset_0_2px_7px_rgba(60,35,10,0.4)] min-[400px]:px-4 sm:grid-cols-6 sm:gap-x-5 sm:px-6 sm:pt-9 lg:block lg:h-[524px] lg:p-0">
        {/* the logo */}
        <Note tilt={-1.2} className="px-[27px] pt-[23px] pb-[22px] col-span-2 sm:col-span-6 sm:w-[262px] sm:justify-self-center lg:absolute lg:top-[37px] lg:left-[37px] lg:w-[262px]">
          <Pin color={RED} className="top-[1px] left-1/2" />
          <Link href="/" title={siteConfig.name} aria-label={siteConfig.name} className="block">
            <Image src={ctmLogo} alt={siteConfig.name} title={siteConfig.name} sizes="210px" className="mx-auto h-auto w-full max-w-[210px]" />
          </Link>
        </Note>

        <SocialNote className="col-span-2 sm:col-span-6 sm:row-start-3 lg:absolute lg:top-[29px] lg:left-[361px] lg:w-[490px]" />
        <ContactNote className="col-span-2 sm:col-span-6 sm:row-start-2 lg:absolute lg:top-[212px] lg:left-[33px] lg:w-[306px]" />

        <nav aria-label="Footer" className="contents">
          {columns.map(({ heading, href, links }, i) => (
            <LinkNote
              key={heading}
              heading={heading}
              href={href}
              links={links}
              {...LINK_NOTES[i % LINK_NOTES.length]}
              delay={0.2 + i * 0.08}
              wide={i === 1}
              // ten services: a size down on desktop so the longest names and the whole list stay on the note and the board
              compact={links.length > 8}
              className={cn(
                // below lg: Company and Read and listen side by side, Services across the board under them
                "sm:col-span-3 lg:absolute",
                i === 0 && "lg:top-[216px] lg:left-[361px] lg:w-[170px]",
                // (wide enough for "Web design & development" and its margin)
                i === 1 && "lg:top-[212px] lg:left-[542px] lg:w-[198px]",
                i === 1 && "max-lg:order-last max-lg:col-span-2 sm:max-lg:col-span-6",
                i === 2 && "lg:top-[215px] lg:left-[751px] lg:w-[182px]"
              )}
            />
          ))}
        </nav>

        {/* desktop: the note written out beside a hovered link */}
        <FooterHoverNote board={cork} />
      </div>
    </div>
  );
}

/** A soft shadow on the floor under someone's feet. */
/** The shadow a figure casts where it stands: tight under its shoes, so its feet sit on the floor. */
function FloorShadow({ className }: { className?: string }) {
  return (
    <>
      {/* the shadow pooled right under the shoes (darkest where they touch the floor) */}
      <span aria-hidden="true" className={cn("absolute h-[18px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(55,36,16,0.7),rgba(55,36,16,0.35)_45%,rgba(55,36,16,0)_100%)]", className)} />
      {/* and a longer, fainter one cast across the floor away from the light (from the left) */}
      <span aria-hidden="true" className={cn("absolute h-[14px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(55,36,16,0.28),rgba(55,36,16,0)_100%)] blur-[2px]", className, "ml-[14%] w-[150%]")} />
    </>
  );
}

/**
 * A speech bubble over one of the two by the board (shown, one line at a time,
 * by useFooterScene): handwritten on paper, its tail pointing down at the speaker.
 */
function SpeechBubble({ id, tail = "left", children, className }: { id: string; tail?: "left" | "right"; children: ReactNode; className?: string }) {
  return (
    <p
      data-bubble={id}
      aria-hidden="true"
      className={cn(
        "invisible absolute z-10 w-max max-w-[150px] rounded-[14px] bg-[#fffaf0] px-3 py-1.5 font-caveat text-[15px] leading-[1.1] font-bold text-[#2b2420] opacity-0 shadow-[0_6px_14px_-4px_rgba(60,40,20,0.35)] xl:max-w-[200px] xl:px-4 xl:py-2 xl:text-[20px]",
        tail === "left" ? "origin-bottom-left" : "origin-bottom-right",
        className
      )}
    >
      {children}
      <span className={cn("absolute -bottom-[6px] size-[12px] rotate-45 rounded-br-[3px] bg-[#fffaf0]", tail === "left" ? "left-[16px]" : "right-[16px]")} />
    </p>
  );
}

/**
 * The caller's side of her phone call (shown a line at a time by useFooterScene):
 * a smaller, cooler bubble with who's speaking, as if heard from her phone.
 */
function CallerBubble({ id, caller, children, className }: { id: string; caller: string; children: ReactNode; className?: string }) {
  return (
    <p
      data-bubble={id}
      aria-hidden="true"
      className={cn(
        "invisible absolute z-10 w-max max-w-[150px] origin-bottom-right rounded-[12px] border border-dashed border-[#9fb3bf] bg-[#eef4f6] px-2.5 py-1 font-caveat text-[14px] leading-[1.1] font-bold text-[#2b3a42] opacity-0 shadow-[0_5px_12px_-5px_rgba(40,60,70,0.35)] xl:max-w-[190px] xl:px-3 xl:py-1.5 xl:text-[18px]",
        className
      )}
    >
      <span className="mb-0.5 flex items-center gap-1 font-instrument text-[9px] font-semibold tracking-[0.08em] text-[#5b7280] uppercase xl:text-[10.5px]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[9px] fill-none stroke-current stroke-[2.4] xl:size-[11px]">
          {ICONS.phone}
        </svg>
        {caller}
      </span>
      {children}
    </p>
  );
}

/**
 * Her phone ringing, at her ear (useFooterScene): ripples
 * spreading from it and a little tag of who's calling.
 */
function PhoneRing({ caller, calling, className }: { caller: string; calling: string; className?: string }) {
  return (
    <div data-part="phone-ring" aria-hidden="true" className={cn("invisible absolute z-10 opacity-0", className)}>
      {[0, 1, 2].map((i) => (
        <span key={i} data-part="ripple" className="absolute top-1/2 left-1/2 size-[18px] -translate-1/2 rounded-full border-2 border-[#f28a3a] xl:size-[26px]" />
      ))}
      <span className="absolute bottom-[calc(100%+10px)] -left-3 flex w-max xl:left-1/2 xl:-translate-x-1/2 items-center gap-1 rounded-full bg-[#2b2420] px-2 py-0.5 font-instrument text-[9px] leading-[14px] font-semibold text-[#fbf3e4] shadow-[0_4px_10px_-4px_rgba(40,25,10,0.5)] xl:px-2.5 xl:py-1 xl:text-[11px]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[9px] fill-none stroke-[#f28a3a] stroke-[2.4] xl:size-[11px]">
          {ICONS.phone}
        </svg>
        {caller} <span className="font-normal opacity-75">{calling}</span>
      </span>
    </div>
  );
}

/**
 * The site footer: the studio's pinboard (Figma 211:1226). A cork board in a
 * wooden frame on a paper wall, our logo, "Find us online", our numbers and
 * address and the link lists all pinned to it; two of the team stand either
 * side (on smaller screens, under it), a faint city behind them; the small
 * print on a dark strip at the foot.
 *
 *  - xl (1280+): the 1440 design to its coordinates, centred;
 *  - below: the board fills the width, the two stand on the floor under it.
 * Everything drops, rises or slides in as it scrolls into view.
 */
export function BoardFooter() {
  const ref = useScrollReveal({ persistent: true }); // (it stays while the pages change)
  const sceneRef = useFooterScene();
  const { copyright, privacy, scene } = footerContent;
  return (
    <footer ref={ref} className="relative isolate overflow-hidden">
      <div className="@container relative bg-[#dcc8a7] bg-[url(/images/website/footer/board/wall.webp)] bg-size-[320px] xl:h-[calc(714px*var(--hs))]">
        {/* the torn top edge of the paper wall */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[46px] bg-size-[720px_46px] bg-repeat-x" style={{ backgroundImage: `url(${ART}/torn-edge.svg)` }} />
        {/* the city, faint, on the floor line; and the floor */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-[56px] h-[110px] bg-size-[704px_110px] bg-bottom bg-repeat-x opacity-60 xl:bottom-[64px] xl:h-[150px] xl:bg-size-[960px_150px] xl:opacity-100" style={{ backgroundImage: `url(${ART}/skyline.svg)` }} />
        {/* the floor they stand on: a warm paper floor, its edge where it meets the city behind */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[56px] border-t border-[rgba(110,80,45,0.28)] bg-[linear-gradient(180deg,rgba(160,128,86,0.5),rgba(178,150,108,0.42)_45%,rgba(190,164,124,0.32))] xl:h-[64px]" />

        {/* lg: the board needs its full 979px, so a narrower margin round it */}
        <div className="relative px-4 pt-[70px] pb-[88px] sm:px-8 sm:pt-[80px] sm:pb-[100px] lg:px-2 xl:static xl:p-0">
          <Board />
        </div>

        {/* the two of them, either side of the board: only on 1280px+ screens (below, just the board on the wall); the plant by him from 1440px, where there's room */}
        {/* (the two of them chat: useFooterScene) */}
        <div ref={sceneRef} className="max-xl:hidden xl:static">
          <div data-sr="slide-left" className="absolute bottom-[6px] left-[6%] h-[200px] sm:h-[240px] xl:bottom-[6px] xl:left-[max(8px,calc(50%-649.3px*var(--hs)))] xl:h-[clamp(385px,calc(53.125cqw_-_295px),calc(470px*var(--hs)))]">
            <div data-actor="lead" className="relative h-full">
              <FloorShadow className="-bottom-[5px] left-[36%] w-[66%] -translate-x-1/2" />
              {/* she is played from her GIF (Girl-03_1.gif, cut by scripts/footer/girl.py), as he is from his */}
              <FooterWalker sprite={GIRL} aspect={451 / 1000} part="girl" />
              {/* her lines, high over her head, and on her calls the caller's, as if from her phone */}
              {SCENE_LINES.filter(({ who }) => who !== "producer").map(({ id, who, line }) =>
                who === "lead" ? (
                  <SpeechBubble key={id} id={id} className="bottom-[102%] left-[30%]">
                    {line}
                  </SpeechBubble>
                ) : (
                  <CallerBubble key={id} id={id} caller={scene.caller} className="bottom-[102%] left-[30%]">
                    {line}
                  </CallerBubble>
                )
              )}
              {/* her phone, ringing in her pocket (she takes it out to answer) */}
              <PhoneRing caller={scene.caller} calling={scene.calling} className="top-[50%] left-[24%]" />
            </div>
          </div>
          <div className="absolute right-[12%] bottom-[6px] h-[208px] sm:right-[10%] sm:h-[250px] xl:right-auto xl:bottom-[6px] xl:left-[min(calc(50%+473px*var(--hs)),calc(100%-var(--mh)*0.475+18px))] xl:h-(--mh) xl:[--mh:clamp(402px,calc(55cqw_-_302px),calc(490px*var(--hs)))]">
            <div data-actor="producer" className="relative h-full will-change-transform">
              <FloorShadow className="-bottom-[5px] left-[51%] w-[64%] -translate-x-1/2" />
              <FooterWalker />
              {/* his lines: opening to his left, toward her (he stands near the right edge) */}
              {SCENE_LINES.filter(({ who }) => who === "producer").map(({ id, line }) => (
                <SpeechBubble key={id} id={id} tail="right" className="right-[46%] bottom-[101%]">
                  {line}
                </SpeechBubble>
              ))}
            </div>
          </div>
          <div data-sr="rise" className="absolute bottom-[6px] max-[90rem]:hidden xl:right-auto xl:bottom-[6px] xl:left-[min(calc(50%+617px*var(--hs)),calc(100%-80px))] xl:h-[calc(103.3px*var(--hs))]">
            <FloorShadow className="-bottom-[5px] left-1/2 w-[90%] -translate-x-1/2" />
            <FooterPlant sizes="72px" className="relative h-full" />
          </div>
        </div>
      </div>

      {/* the small print */}
      <div className="bg-[#2e2420]">
        <div className="mx-auto flex flex-col items-center gap-2 px-5 py-4 text-center font-instrument text-[14px] leading-[19px] text-[#ebe2d8] sm:flex-row sm:justify-between sm:px-8 sm:text-left lg:site-container lg:px-0 xl:h-[51px] xl:py-0 xl:text-[13.5px]">
          <p>{copyright}</p>
          <Link href="/privacy-policy" title={privacy} className="underline underline-offset-[3px] transition-colors hover:text-white">
            {privacy}
          </Link>
        </div>
      </div>
    </footer>
  );
}
