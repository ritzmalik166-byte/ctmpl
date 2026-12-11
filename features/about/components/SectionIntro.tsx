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
      <Image src={paperPlaneAccent} alt="" width={27} height={27} className="size-[27px] shrink-0" />
      {children}
    </p>
  );
}

/** The highlighted headline's words. */
export function HeadlineText({ headline }: { headline: Headline }) {
  return (
    <>
      {headline.before}
      <span className="text-brand-red">{headline.highlight}</span>
      {headline.after}
    </>
  );
}

/** A section heading: 48/54 bold Instrument Sans on desktop, smaller on phones. */
export function SectionHeading({ headline, className, ...data }: { headline: Headline; className?: string } & DataAttrs) {
  return (
    <h2
      {...data}
      className={cn(
        "mt-[9px] text-[34px] leading-[40px] font-bold tracking-[-0.5px] text-ink-soft sm:text-[40px] sm:leading-[46px] lg:text-[48px] lg:leading-[54px]",
        className,
      )}
    >
      <HeadlineText headline={headline} />
    </h2>
  );
}

/** Body copy: 18/28.5 Inter in warm grey (16/26 on phones). */
export function BodyText({ className, children, ...data }: { className?: string; children: ReactNode } & DataAttrs) {
  return (
    <p {...data} className={cn("font-inter text-base leading-[26px] tracking-[-0.2px] text-stone sm:text-lg sm:leading-[28.5px]", className)}>
      {children}
    </p>
  );
}
