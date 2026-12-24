import type { CSSProperties } from "react";
import Link from "next/link";
import { paperColors, Pin } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";
import { type Block, DEF_PAPERS, DEF_PINS, policyContacts } from "../constants/privacy.constants";

/**
 * What goes on each sheet of the policy, by kind of block (see Block):
 * paragraphs, sub-heads, lists, labelled rows, a checklist, a routing slip,
 * the definitions as pinned index cards, the cookies as tags and the contact
 * cards. `data-pv-*` attributes are Policy.Motion's hooks; hovers are CSS,
 * on desktops with a mouse.
 */

const TEXT = "font-inter text-[15.5px] leading-[26px] tracking-[-0.15px] text-stone sm:text-[17px] sm:leading-[28px]";

/** A term picked out with a highlighter stroke (drawn across as it scrolls in). */
const MARK =
  "bg-[linear-gradient(transparent_58%,rgb(251_231_161/0.95)_58%,rgb(251_231_161/0.95)_92%,transparent_92%)] bg-no-repeat [background-size:var(--mark,100%)_100%] box-decoration-clone";

/** An underline drawn in from the left on hover. */
const DRAWN_UNDERLINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-[position:0_100%] bg-no-repeat transition-[background-size,color] duration-300 pointer-fine:hover:bg-[length:100%_1.5px]";

export function PolicyBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return (
        <p data-pv-block className={cn(TEXT, "mt-4 first:mt-0")}>
          {linkify(block.text)}
        </p>
      );

    case "sub":
      return (
        <h3 data-pv-block className="mt-9 flex items-center gap-3 text-[19px] leading-[1.3] font-bold text-ink-warm first:mt-0 sm:text-[21px]">
          <span aria-hidden="true" className="h-[3px] w-5 shrink-0 rounded-full bg-terracotta-deep" />
          {block.text}
        </h3>
      );

    case "list":
      return (
        <ul data-pv-block className="mt-5 grid gap-2.5">
          {block.items.map((item, i) => (
            <li key={item} data-pv-row className={cn(TEXT, "group/li flex items-start gap-3.5")}>
              {/* a small inked square, a different tilt each time */}
              <span
                aria-hidden="true"
                className="mt-[9px] size-2.5 shrink-0 rounded-[2px] border-2 border-brand-red/80 transition-[rotate,background-color] duration-300 pointer-fine:group-hover/li:rotate-45 pointer-fine:group-hover/li:bg-brand-red/80 sm:mt-[10px]"
                style={{ rotate: `${(i % 3) * 8 - 8}deg` }}
              />
              <span className="font-medium text-ink-warm">{item}</span>
            </li>
          ))}
        </ul>
      );

    case "terms":
      return (
        <dl data-pv-block className="mt-5 grid gap-5">
          {block.items.map((t) => (
            <div key={t.term} data-pv-row className="group/term rounded-[6px] border-l-[3px] border-[#e7d8bf] pl-5 transition-colors duration-300 pointer-fine:hover:border-terracotta-deep">
              <dt className="text-[17px] font-bold text-ink-warm sm:text-lg">
                <span data-pv-mark className={MARK}>
                  {t.term}
                </span>
              </dt>
              <dd className={cn(TEXT, "mt-1.5")}>{linkify(t.text)}</dd>
            </div>
          ))}
        </dl>
      );

    case "checks":
      return (
        <ol data-pv-block className="mt-6 grid gap-2">
          {block.items.map((t) => (
            <li
              key={t.term}
              data-pv-row
              className="group/check flex gap-4 rounded-[6px] px-2 py-3 transition-colors duration-300 sm:px-3 pointer-fine:hover:bg-[rgb(251_231_161/0.38)]"
            >
              <svg aria-hidden="true" viewBox="0 0 28 28" className="mt-0.5 size-7 shrink-0 overflow-visible">
                <path d="M4 5.5 Q4 4 5.6 4 L22.6 3.6 Q24.2 3.6 24.2 5.2 L24.4 22.6 Q24.4 24.2 22.8 24.2 L5.2 24.4 Q3.6 24.4 3.7 22.8 Z" fill="#fffdf7" stroke="#30435c" strokeWidth="1.8" strokeLinejoin="round" />
                <path
                  data-pv-tick
                  pathLength={1}
                  d="M7.5 14.5 L12.2 19.5 L26 3"
                  fill="none"
                  stroke="#3e805f"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="origin-[12px_19px] transition-transform duration-300 pointer-fine:group-hover/check:scale-110 pointer-fine:group-hover/check:-rotate-6"
                />
              </svg>
              <div>
                <p className="text-[17px] leading-[1.35] font-bold text-ink-warm sm:text-lg">{t.term}</p>
                <p className={cn(TEXT, "mt-1")}>{t.text}</p>
              </div>
            </li>
          ))}
        </ol>
      );

    case "route":
      return (
        <div data-pv-block className="mt-6 overflow-hidden rounded-[6px] border border-[#e2d3bb] bg-[rgb(255_250_240/0.7)]">
          <p className="flex items-center justify-between border-b border-dashed border-[#d9c7a9] px-4 py-2.5 font-inter text-[11px] font-bold tracking-[1.4px] text-terracotta-deep uppercase sm:px-5">
            <span>Routing slip</span>
            <span aria-hidden="true">{block.items.length} stops</span>
          </p>
          <ul>
            {block.items.map((t, i) => (
              <li
                key={t.term}
                data-pv-row
                className="group/route grid gap-2 border-b border-dashed border-[#e7d9c2] px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)] sm:gap-6 sm:px-5 pointer-fine:hover:bg-[rgb(207_223_240/0.35)]"
              >
                <p className="flex items-start gap-2.5 text-[16.5px] leading-[1.35] font-bold text-ink-warm">
                  <span
                    aria-hidden="true"
                    className="mt-[1px] grid size-6 shrink-0 place-items-center rounded-full border-2 border-marker-blue font-inter text-[11px] font-bold text-marker-blue transition-[background-color,color,rotate] duration-300 pointer-fine:group-hover/route:-rotate-12 pointer-fine:group-hover/route:bg-marker-blue pointer-fine:group-hover/route:text-white"
                  >
                    {i + 1}
                  </span>
                  <span className="transition-transform duration-300 pointer-fine:group-hover/route:translate-x-1">{t.term}</span>
                </p>
                <p className={TEXT}>{t.text}</p>
              </li>
            ))}
          </ul>
        </div>
      );

    case "defs":
      return (
        <ul data-pv-defs className="mt-7 grid gap-x-5 gap-y-7 sm:grid-cols-2">
          {block.items.map((t, i) => (
            <li key={t.term} data-pv-def className="group/def relative">
              <div data-pv-def-card className="h-full">
              <div
                className={cn(
                  "relative h-full origin-top rounded-[4px] px-5 pt-6 pb-5 shadow-[0_8px_18px_rgb(61_41_20/0.12)] [rotate:var(--r)]",
                  "transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(.3,1.7,.45,1)] pointer-fine:group-hover/def:-translate-y-1.5 pointer-fine:group-hover/def:shadow-[0_20px_32px_rgb(61_41_20/0.18)] pointer-fine:group-hover/def:[rotate:0deg]",
                  paperColors[DEF_PAPERS[i % DEF_PAPERS.length]],
                )}
                style={{ "--r": `${[-1.2, 0.9, -0.6, 1.3, -1, 0.5][i % 6]}deg` } as CSSProperties}
              >
                <p className="font-inter text-[10.5px] font-bold tracking-[1.3px] text-terracotta-deep uppercase">Def. {String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-[19px] leading-[1.25] font-bold text-ink-warm">{t.term}</p>
                <p className="mt-2 font-inter text-[14.5px] leading-[23px] text-[#5a524b]">{linkify(t.text)}</p>
              </div>
              </div>
              <Pin
                data-pv-def-pin
                color={DEF_PINS[i % DEF_PINS.length]}
                className="-top-1.5 left-[calc(50%-7px)] transition-[scale,translate] duration-300 pointer-fine:group-hover/def:translate-y-px pointer-fine:group-hover/def:scale-[0.85]"
              />
            </li>
          ))}
        </ul>
      );

    case "cookies":
      return (
        <ul data-pv-block className="mt-8 grid gap-7 xl:grid-cols-3 xl:gap-5">
          {block.items.map((c, i) => (
            <li key={c.name} data-pv-tagcard className="group/cookie relative pt-6">
              {/* the string it hangs from */}
              <svg aria-hidden="true" viewBox="0 0 40 30" className="absolute top-0 left-[calc(50%-20px)] h-[30px] w-10 overflow-visible xl:left-[calc(50%-20px)]">
                <path d="M20 0 C 12 10, 28 16, 20 27" fill="none" stroke="#a8875a" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <div
                data-pv-tagcard-body
                className={cn(
                  "relative origin-top rounded-[6px] rounded-t-[20px] border border-[#e3cfa9] px-5 pt-7 pb-5 shadow-[0_10px_20px_rgb(61_41_20/0.12)] sm:max-xl:grid sm:max-xl:grid-cols-[200px_minmax(0,1fr)] sm:max-xl:gap-6",
                  "pointer-fine:group-hover/cookie:animate-[pv-swing_1.4s_ease-in-out]",
                  ["bg-[#f6e3bd]", "bg-note-blue", "bg-note-green"][i % 3],
                )}
              >
                {/* the punched, ringed hole */}
                <span aria-hidden="true" className="absolute top-2.5 left-[calc(50%-7px)] size-3.5 rounded-full border-2 border-[#c8a252] bg-paper-wall" />
                <div>
                  <p className="text-[18px] leading-[1.25] font-bold text-ink-warm">{c.name}</p>
                  <dl className="mt-3 grid gap-1.5 font-inter text-[13px] leading-[18px]">
                    <div className="flex flex-wrap gap-x-1.5">
                      <dt className="font-bold tracking-[0.6px] text-terracotta-deep uppercase">Type</dt>
                      <dd className="font-semibold text-ink-warm">{c.type}</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-1.5">
                      <dt className="font-bold tracking-[0.6px] text-terracotta-deep uppercase">Administered by</dt>
                      <dd className="font-semibold text-ink-warm">{c.by}</dd>
                    </div>
                  </dl>
                </div>
                <p className="mt-4 border-t border-dashed border-[rgb(122_83_38/0.25)] pt-3 font-inter text-[14.5px] leading-[23px] text-[#5a524b] sm:max-xl:mt-0 sm:max-xl:border-t-0 sm:max-xl:border-l sm:max-xl:pt-0 sm:max-xl:pl-6">
                  <span className="font-bold text-ink-warm">Purpose: </span>
                  {c.purpose}
                </p>
              </div>
            </li>
          ))}
        </ul>
      );

    case "contact":
      return (
        <ul data-pv-defs className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {policyContacts.map((c, i) => {
            const external = c.href.startsWith("http");
            const inner = (
              <>
                <ContactGlyph icon={c.icon} />
                <span className="mt-4 block font-inter text-[11px] font-bold tracking-[1.3px] text-terracotta-deep uppercase">{c.label}</span>
                <span className={cn(DRAWN_UNDERLINE, "mt-2 inline text-[17px] leading-[1.35] font-bold [overflow-wrap:anywhere] text-ink-warm pointer-fine:group-hover/contact:bg-[length:100%_1.5px]")}>
                  {c.value}
                </span>
                <span aria-hidden="true" className="mt-4 block font-inter text-[13px] font-bold text-terracotta-deep">
                  {c.icon === "mail" ? "Write to us" : c.icon === "phone" ? "Call us" : "Open the page"}{" "}
                  <span className="inline-block transition-transform duration-300 pointer-fine:group-hover/contact:translate-x-1.5">→</span>
                </span>
              </>
            );
            const cardClass = cn(
              "relative block h-full origin-top rounded-[4px] px-6 pt-7 pb-6 shadow-[0_10px_22px_rgb(61_41_20/0.13)] [rotate:var(--r)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal-blue",
              "transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(.3,1.7,.45,1)] pointer-fine:group-hover/contact:-translate-y-2 pointer-fine:group-hover/contact:shadow-[0_24px_36px_rgb(61_41_20/0.2)] pointer-fine:group-hover/contact:[rotate:0deg]",
              paperColors[c.color],
            );
            const style = { "--r": `${[-1.5, 1, -0.8][i % 3]}deg` } as CSSProperties;
            return (
              <li key={c.label} data-pv-def className={cn("group/contact relative", i === 2 && "sm:max-xl:col-span-2")}>
                <div data-pv-def-card className="h-full">
                  {c.href.startsWith("/") ? (
                    <Link href={c.href} title={`${c.label}: ${c.value}`} className={cardClass} style={style}>
                      {inner}
                    </Link>
                  ) : (
                    <a href={c.href} title={`${c.label}: ${c.value}`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cardClass} style={style}>
                      {inner}
                    </a>
                  )}
                </div>
                <Pin data-pv-def-pin color={c.pin} className="-top-1.5 left-[calc(50%-7px)] transition-transform duration-300 pointer-fine:group-hover/contact:scale-[0.85]" />
              </li>
            );
          })}
        </ul>
      );
  }
}

/** The contact cards' ink doodles (drawn on as they scroll in; they wiggle on hover). */
function ContactGlyph({ icon }: { icon: "mail" | "page" | "phone" }) {
  const common = {
    fill: "none",
    stroke: "#30435c",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    pathLength: 1,
    "data-pv-draw": "",
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="size-12 overflow-visible transition-transform duration-500 ease-[cubic-bezier(.3,1.8,.45,1)] pointer-fine:group-hover/contact:-rotate-8 pointer-fine:group-hover/contact:scale-110"
    >
      {icon === "mail" && (
        <>
          <path {...common} d="M6 13 H42 V37 H6 Z" />
          <path {...common} d="M6 13 L24 27 L42 13" />
        </>
      )}
      {icon === "page" && (
        <>
          <path {...common} d="M12 5 H30 L38 13 V43 H12 Z" />
          <path {...common} d="M30 5 V13 H38" />
          <path {...common} d="M18 22 H32 M18 29 H32 M18 36 H26" />
        </>
      )}
      {icon === "phone" && (
        <path
          {...common}
          d="M14 6 L20 6 L23 15 L18.5 18 C 21 24, 24 27, 30 29.5 L33 25 L42 28 L42 34 C 42 38, 39 41, 35 41 C 20 40, 8 28, 7 13 C 7 9, 10 6, 14 6 Z"
        />
      )}
    </svg>
  );
}

/** Web addresses in the copy become links (the site's own pages open in place). */
function linkify(text: string) {
  const parts = text.split(/(https:\/\/creativethinksmedia\.com\/[^\s]*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const path = part.replace("https://creativethinksmedia.com", "") || "/";
    return (
      <Link key={i} href={path} title={part} className={cn(DRAWN_UNDERLINE, "font-semibold text-terracotta-deep [overflow-wrap:anywhere]")}>
        {part}
      </Link>
    );
  });
}
