import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { DataAttrs } from "./SectionIntro";
import paperWall from "@/public/images/website/about/paper-wall.png";
import pinRed from "@/public/images/website/about/pin-red.svg";
import pinNavy from "@/public/images/website/about/pin-navy.svg";
import pinTan from "@/public/images/website/about/pin-tan.svg";
import pinGreen from "@/public/images/website/about/pin-green.svg";
import pinTerracotta from "@/public/images/website/about/pin-terracotta.svg";
import pinHighlight from "@/public/images/website/about/pin-highlight.svg";

/**
 * The About page's paper-craft pieces: the textured wall behind every
 * section, masking tape, push pins and the notes and cards pinned up.
 */

/** Each section's wash over the paper wall (Figma "tint · …"; also used by the Service page). */
export const tints = {
  beige: "bg-[rgb(236_224_203/0.7)]",
  rose: "bg-[rgb(252_239_230/0.88)]",
  cream: "bg-[rgb(250_247_242/0.8)]",
  blush: "bg-[rgb(233_220_210/0.6)]",
  peach: "bg-[rgb(239_205_170/0.9)]",
  blue: "bg-[rgb(217_226_230/0.6)]",
  sage: "bg-[rgb(221_220_204/0.85)]",
  reception: "bg-[rgb(252_239_230/0.75)]",
  none: "",
} as const;

/** The textured paper wall filling its section, with an optional colour wash. */
export function PaperWall({ tint, className }: { tint: keyof typeof tints; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      <Image src={paperWall} alt="Textured paper wall in the Creative Thinks Media studio" title="Textured paper wall in the Creative Thinks Media studio" fill sizes="100vw" className="object-cover" />
      {tint !== "none" && <div className={cn("absolute inset-0", tints[tint])} />}
    </div>
  );
}

/** A strip of masking tape, 20 px tall. Place it with `className`/`style`. */
export function Tape({
  width,
  rotate,
  className,
  style,
  ...data
}: { width: number; rotate: number; className?: string; style?: CSSProperties } & DataAttrs) {
  return (
    <span
      {...data}
      aria-hidden="true"
      className={cn("absolute block h-5 bg-tape shadow-[0_1px_3px_0_rgba(61,41,20,0.1)]", className)}
      style={{ width, rotate: `${rotate}deg`, ...style }}
    />
  );
}

const pins = { red: pinRed, navy: pinNavy, tan: pinTan, green: pinGreen, terracotta: pinTerracotta } as const;
export type PinColor = keyof typeof pins;

/** A push pin (its 14 px head; the drawing's shadow spills past it). Place it with `className`/`style`. */
export function Pin({ color, className, style, ...data }: { color: PinColor; className?: string; style?: CSSProperties } & DataAttrs) {
  return (
    <span {...data} aria-hidden="true" className={cn("absolute z-10 size-3.5", className)} style={style}>
      <Image src={pins[color]} alt={`${color[0].toUpperCase()}${color.slice(1)} push pin`} title={`${color[0].toUpperCase()}${color.slice(1)} push pin`} width={20} height={20} className="absolute -top-px -left-[3px] size-5 max-w-none" />
      <Image src={pinHighlight} alt="Shine on the push pin" title="Shine on the push pin" width={5} height={5} className="absolute top-0.5 left-1 size-[5px] max-w-none" />
    </span>
  );
}

/** Paper colours of the notes and cards. */
export const paperColors = {
  notepaper: "bg-notepaper",
  card: "bg-index-card",
  yellow: "bg-note-yellow",
  pink: "bg-note-pink",
  green: "bg-note-green",
  blue: "bg-note-blue",
} as const;
export type PaperColor = keyof typeof paperColors;

/** A sheet of paper stuck to the wall: rounded corners and the soft shadow every note casts. */
export function Note({
  color,
  rotate = 0,
  className,
  style,
  children,
  ...data
}: {
  color: PaperColor;
  rotate?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & DataAttrs) {
  return (
    <div
      {...data}
      className={cn("relative rounded-[4px] drop-shadow-note", paperColors[color], className)}
      style={{ rotate: rotate ? `${rotate}deg` : undefined, ...style }}
    >
      {children}
    </div>
  );
}

/** The small typed label on cards and notes ("WORDS WE AGREE WITH · …"). */
export function TypedLabel({ className, children, ...data }: { className?: string; children: ReactNode } & DataAttrs) {
  return (
    <p {...data} className={cn("font-inter text-xs font-bold tracking-[1.2px] text-terracotta-deep uppercase", className)}>
      {children}
    </p>
  );
}

/**
 * A quote card: a typed label, then a Hindi line or an English handwritten
 * quote, and optionally a line of plain text below (its English meaning or
 * a note). Padding and type follow Figma (34 px sides, Hindi 28/42 or 24/36).
 */
export function QuoteCard({
  label,
  hindi,
  quote,
  english,
  size = "lg",
  rotate = 0,
  tapeRotate,
  className,
  ...data
}: {
  label: string;
  hindi?: string;
  /** An English quote, handwritten (in place of `hindi`). */
  quote?: string;
  english?: string;
  size?: "lg" | "md";
  rotate?: number;
  /** Tilt of the tape stuck across the middle of its top edge (none if omitted). */
  tapeRotate?: number;
  className?: string;
} & DataAttrs) {
  return (
    <Note {...data} color="notepaper" rotate={rotate} className={cn("px-6 pt-[30px] pb-8 sm:px-[34px]", className)}>
      {tapeRotate !== undefined && <Tape width={84} rotate={tapeRotate} className="-top-[8.5px] left-[calc(50%-40.4px)]" />}
      <TypedLabel>{label}</TypedLabel>
      {hindi && (
        <p
          lang="hi"
          className={cn(
            "mt-[18px] font-devanagari text-ink-warm",
            size === "lg" ? "text-[22px] leading-[34px] sm:text-[28px] sm:leading-[42px]" : "text-xl leading-[32px] sm:text-2xl sm:leading-[36px]",
          )}
        >
          {hindi}
        </p>
      )}
      {quote && (
        <p className="mt-4 font-instrument text-[28px] leading-8 font-bold text-marker-navy sm:text-[32px] sm:leading-9">{quote}</p>
      )}
      {english && <p className="mt-3.5 font-inter text-[15px] leading-[23px] font-medium text-stone">{english}</p>}
    </Note>
  );
}

/**
 * Something tilted, placed by its centre in Figma px. (Figma gives the box
 * around a tilted shape; its centre is the shape's centre.)
 */
export function Tilted({
  x,
  y,
  rotate,
  className,
  children,
  ...data
}: { x: number; y: number; rotate: number; className?: string; children: ReactNode } & DataAttrs) {
  return (
    <div {...data} className={cn("absolute", className)} style={{ left: x, top: y, translate: "-50% -50%", rotate: `${rotate}deg` }}>
      {children}
    </div>
  );
}
