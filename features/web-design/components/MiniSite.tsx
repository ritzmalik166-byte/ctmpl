import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type MiniSiteProps = {
  /** "design": the finished page in colour; "wire": the same page as grey wireframe boxes. */
  variant?: "design" | "wire";
  /** "wide": a desktop page (30 em across); "narrow": the phone layout (16 em across). */
  layout?: "wide" | "narrow";
  /** The headline in the hero block. */
  title?: string;
  className?: string;
};

/**
 * A small paper website: navbar, hero, cards and footer, cut from coloured
 * paper. It is sized in em and scales to whatever box holds it (its font size
 * is a share of its own width), so the same page fits the hero monitor, the
 * build desk and the phone and tablet cut-outs. Blocks carry `data-block`, so
 * the scenes can drop them in one by one.
 */
function MiniSite({ variant = "design", layout = "wide", title = "Your brand, online.", className }: MiniSiteProps) {
  const wire = variant === "wire";
  const narrow = layout === "narrow";

  return (
    <div aria-hidden="true" className={cn("@container w-full select-none", className)}>
      <div className="flex flex-col gap-[1.1em] bg-notepaper px-[1.4em] pt-[1.1em] pb-[1.4em]" style={{ fontSize: narrow ? "6.25cqw" : "3.3333cqw" }}>
        {/* navbar */}
        <div data-block className="flex items-center justify-between">
          <div className="flex items-center gap-[0.4em]">
            <span className={cn("size-[1.1em] rounded-full", wire ? "border-[0.12em] border-dashed border-[#9a9189]" : "bg-brand-red")} />
            <Bar wire={wire} className="w-[3.4em]" tone="ink" />
          </div>
          {narrow ? (
            <span className="flex flex-col gap-[0.22em]">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("h-[0.18em] w-[1.3em] rounded-full", wire ? "bg-[#b9b1a7]" : "bg-ink-warm")} />
              ))}
            </span>
          ) : (
            <div className="flex items-center gap-[0.8em]">
              <Bar wire={wire} className="w-[2em]" />
              <Bar wire={wire} className="w-[2em]" />
              <Bar wire={wire} className="w-[2em]" />
              <span className={cn("h-[1.3em] w-[3.6em] rounded-[0.3em]", wire ? "border-[0.12em] border-[#9a9189]" : "bg-royal-blue")} />
            </div>
          )}
        </div>

        {/* hero */}
        <div data-block className={cn("grid items-center gap-[1em]", narrow ? "grid-cols-1" : "grid-cols-[1.1fr_1fr]")}>
          <div className={cn(narrow && "order-2")}>
            {wire ? (
              <div className="flex flex-col gap-[0.45em]">
                <Bar wire className="h-[1.1em] w-[90%]" />
                <Bar wire className="h-[1.1em] w-[65%]" />
              </div>
            ) : (
              <p className="text-[1.9em] leading-[1.05] font-bold tracking-[-0.03em] text-ink-warm">{title}</p>
            )}
            <div className="mt-[0.8em] flex flex-col gap-[0.35em]">
              <Bar wire={wire} className="w-full" />
              <Bar wire={wire} className="w-[80%]" />
            </div>
            <div className="mt-[1em] flex gap-[0.5em]">
              <span className={cn("h-[1.6em] w-[5em] rounded-[0.35em]", wire ? "border-[0.12em] border-[#9a9189]" : "bg-royal-blue shadow-[0_0.15em_0_#1b37b3]")} data-cta />
              <span className={cn("h-[1.6em] w-[4em] rounded-[0.35em] border-[0.12em]", wire ? "border-dashed border-[#b9b1a7]" : "border-ink-warm/70")} />
            </div>
          </div>
          <PaperPicture wire={wire} className={cn(narrow ? "order-1 h-[8em]" : "h-[9.5em]")} />
        </div>

        {/* cards */}
        <div data-block className={cn("grid gap-[0.7em]", narrow ? "grid-cols-1" : "grid-cols-3")}>
          {(["bg-note-yellow", "bg-note-pink", "bg-note-green"] as const).map((paper, i) => (
            <div
              key={paper}
              className={cn(
                "rounded-[0.35em] p-[0.7em]",
                wire ? "border-[0.12em] border-dashed border-[#b9b1a7]" : `${paper} shadow-[0_0.12em_0.25em_rgb(61_41_20/0.15)]`,
                narrow && i > 1 && "hidden",
              )}
            >
              <span className={cn("block size-[1.3em] rounded-full", wire ? "bg-[#d9d3ca]" : "bg-white/70")} />
              <Bar wire={wire} className="mt-[0.6em] w-[70%]" tone="ink" />
              <Bar wire={wire} className="mt-[0.35em] w-full" />
              <Bar wire={wire} className="mt-[0.3em] w-[85%]" />
            </div>
          ))}
        </div>

        {/* quote strip */}
        <div data-block className={cn("rounded-[0.35em] px-[1em] py-[0.9em]", wire ? "border-[0.12em] border-dashed border-[#b9b1a7]" : "bg-[#efe3cf]")}>
          <Bar wire={wire} className="mx-auto w-[60%]" tone="ink" />
          <Bar wire={wire} className="mx-auto mt-[0.4em] w-[40%]" />
        </div>

        {/* footer */}
        <div data-block className={cn("flex items-center justify-between rounded-[0.35em] px-[1em] py-[0.9em]", wire ? "bg-[#e2ddd5]" : "bg-ink-warm")}>
          <span className={cn("size-[1em] rounded-full", wire ? "bg-[#c4bdb3]" : "bg-brand-red")} />
          <div className="flex gap-[0.5em]">
            <span className={cn("h-[0.3em] w-[2.2em] rounded-full", wire ? "bg-[#c4bdb3]" : "bg-[#8d8279]")} />
            <span className={cn("h-[0.3em] w-[2.2em] rounded-full", wire ? "bg-[#c4bdb3]" : "bg-[#8d8279]")} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A line of text, drawn as a rounded bar. */
function Bar({ wire, tone = "soft", className }: { wire?: boolean; tone?: "soft" | "ink"; className?: string }) {
  return (
    <span
      className={cn(
        "block h-[0.38em] rounded-full",
        wire ? "bg-[#cfc8bf]" : tone === "ink" ? "bg-ink-warm/80" : "bg-[#b9aea3]",
        className,
      )}
    />
  );
}

/** The hero picture: a paper landscape (sky, sun, two hills), or a crossed-out box on the wireframe. */
function PaperPicture({ wire, className }: { wire?: boolean; className?: string }): ReactNode {
  if (wire) {
    return (
      <div className={cn("relative overflow-hidden rounded-[0.4em] border-[0.12em] border-[#9a9189] bg-[#ebe6de]", className)}>
        <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path d="M0 0 100 100M100 0 0 100" stroke="#b3aaa0" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    );
  }
  return (
    <div className={cn("relative overflow-hidden rounded-[0.4em] bg-note-blue shadow-[0_0.15em_0.3em_rgb(61_41_20/0.18)]", className)}>
      <span className="absolute top-[18%] right-[16%] size-[22%] rounded-full bg-note-yellow" style={{ aspectRatio: 1, height: "auto" }} />
      <span className="absolute -bottom-[8%] -left-[10%] h-[70%] w-[75%] bg-[#8fb08a]" style={{ clipPath: "polygon(0 100%, 50% 8%, 100% 100%)" }} />
      <span className="absolute -right-[12%] -bottom-[8%] h-[58%] w-[80%] bg-[#5f8a6a]" style={{ clipPath: "polygon(0 100%, 52% 0, 100% 100%)" }} />
      <span className="absolute inset-x-0 bottom-0 h-[14%] bg-[#d9c39b]" />
    </div>
  );
}

export default MiniSite;
