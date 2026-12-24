import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import paperPlaneAccent from "@/public/images/website/about/paper-plane-accent.svg";

/** Extra `data-*` attributes (animation hooks) passed through to the element. */
export type DataAttrs = { [key: `data-${string}`]: string | undefined };

/** A headline with one phrase picked out in brand red: "before *highlight* after". */
export type Headline = { before: string; highlight: string; after: string };

/** The section label: a little orange paper plane and small caps (Figma "paper-plane-accent" + label). */
export function Eyebrow({ className, children, ...data }: { className?: string; children: ReactNode } & DataAttrs) {
  return (
    <p {...data} className={cn("flex items-center gap-2.5 text-xs leading-4 font-semibold tracking-[0.6px] text-ink-deep uppercase", className)}>
      <Image src={paperPlaneAccent} alt="Paper plane beside the section label" title="Paper plane beside the section label" aria-hidden="true" width={27} height={27} className="size-[27px] shrink-0" />
      {children}
    </p>
  );
}

/**
 * The headline with the first letter of every word in capitals ("we build sites" → "We Build Sites").
 * Done on the text, not with CSS `capitalize`, so letter-by-letter animations (SplitText chars) still read right.
 * A word may run across the parts ("paper" + "-craft"), so each part looks at the letter before it.
 */
export function titleCaseHeadline({ before, highlight, after }: Headline): Headline {
  let prev = " ";
  const cap = (text: string) => {
    const out = text.replace(/\S+/g, (word, at: number) => {
      const start = at === 0 ? prev : text[at - 1];
      return /\s/.test(start) ? word.replace(/^(\P{L}*)(\p{L})/u, (_m, lead: string, letter: string) => lead + letter.toUpperCase()) : word;
    });
    if (text) prev = text[text.length - 1];
    return out;
  };
  return { before: cap(before), highlight: cap(highlight), after: cap(after) };
}

/** A plain heading with the first letter of every word in capitals (see titleCaseHeadline). */
export function titleCase(text: string): string {
  return titleCaseHeadline({ before: text, highlight: "", after: "" }).before;
}

/** The section headings' type: 48px on desktop, smaller on phones, at the font's normal line height. */
export const SECTION_HEADING_TYPE = "text-[34px] leading-[normal] font-bold tracking-[-0.5px] sm:text-[40px] lg:text-[48px]";

/** The highlighted headline's words; `titleCase` capitalises every word (as every section heading does). */
export function HeadlineText({ headline, titleCase }: { headline: Headline; titleCase?: boolean }) {
  const h = titleCase ? titleCaseHeadline(headline) : headline;
  return (
    <>
      {h.before}
      <span className="text-brand-red">{h.highlight}</span>
      {h.after}
    </>
  );
}

/** A section heading: 48px bold Instrument Sans on desktop (smaller on phones), normal line height, every word capitalised. */
export function SectionHeading({
  headline,
  className,
  type = SECTION_HEADING_TYPE,
  ...data
}: { headline: Headline; className?: string; /** Replaces the size/weight classes (e.g. the Blog page's fixed 48px). */ type?: string } & DataAttrs) {
  return (
    <h2
      {...data}
      className={cn(
        `mt-[9px] ${type} text-ink-soft`,
        className,
      )}
    >
      <HeadlineText headline={headline} titleCase />
    </h2>
  );
}

/** Body copy's default size: 18/28.5 (16/26 on phones). */
export const BODY_TEXT_TYPE = "text-base leading-[26px] sm:text-lg sm:leading-[28.5px]";

/** Body copy: Inter in warm grey, at BODY_TEXT_TYPE unless `type` gives another size. */
export function BodyText({ className, children, type = BODY_TEXT_TYPE, ...data }: { className?: string; children: ReactNode; type?: string } & DataAttrs) {
  return (
    <p {...data} className={cn(`font-inter ${type} tracking-[-0.2px] text-stone`, className)}>
      {children}
    </p>
  );
}
