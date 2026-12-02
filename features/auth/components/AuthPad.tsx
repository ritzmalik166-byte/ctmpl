import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { PadEnvelope, PadStamp } from "@/features/home/components/StartConversation.PadEnvelope";

/**
 * The spiral letter pad of "Start a conversation" (and the menu's "Letters to
 * the editor"): cream paper with a red margin line, wire rings along its top,
 * the airmail envelope tucked behind its top right and the CTM postage stamp
 * stuck over that corner. Grows with its content.
 */
export function AuthPad({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative pt-12 pr-2 sm:pr-4", className)}>
      <div className="relative">
        <PadEnvelope />

        <div className="relative min-h-[420px] bg-[#fffdf6] bg-[linear-gradient(90deg,transparent_22px,#e58a80_22px,#e58a80_23.5px,transparent_23.5px)] pt-9 pr-6 pb-8 pl-10 shadow-[0_10px_24px_rgba(64,41,20,0.22),0_2px_4px_rgba(64,41,20,0.1)] sm:pr-9 sm:pl-12">
          {/* a sheet underneath, peeking out at the bottom */}
          <span
            aria-hidden="true"
            className="absolute inset-x-2 -bottom-2 -z-10 h-6 rotate-[0.6deg] bg-[#f6efe2] shadow-[0_6px_12px_rgba(64,41,20,0.18)]"
          />
          {children}
        </div>

        <PadStamp />

        {/* wire rings through punched holes */}
        <span aria-hidden="true" className="pointer-events-none absolute -top-3 right-6 left-6 flex justify-between">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="relative h-[26px] w-3">
              <span className="absolute bottom-0 left-0.5 size-2 rounded-full bg-[#c9a472]" />
              <span className="absolute top-0 left-[3px] h-5 w-1.5 rounded-[3px] border-2 border-[#6b6b6b]" />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Eyebrow + headline + intro at the top of a pad sheet. */
export function PadHeading({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <div>
      <p className="font-typewriter text-[12px] leading-[14px] font-bold tracking-[2px] text-[#2b2825] uppercase">{eyebrow}</p>
      <h1 className="mt-3 font-instrument text-[30px] leading-[1.08] font-bold tracking-[-0.5px] text-[#2b2825] sm:text-[38px]">
        {title}
      </h1>
      {intro && <p className="mt-3 max-w-[420px] font-serif-roman text-[18px] leading-[1.3] text-[#3d3026] sm:text-[19px]">{intro}</p>}
    </div>
  );
}

/** A red rubber stamp, thumped on (VERIFIED, SUBMITTED, PENDING…). */
export function RubberStamp({
  children,
  tone = "red",
  className,
}: {
  children: ReactNode;
  tone?: "red" | "green" | "blue";
  className?: string;
}) {
  const colors = {
    red: "border-[#e05a47] text-[#e05a47]",
    green: "border-[#2f8a4f] text-[#2f8a4f]",
    blue: "border-[#2b6391] text-[#2b6391]",
  }[tone];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "auth-stamp pointer-events-none absolute inline-block rounded-md border-[3px] px-3 py-1 font-inter text-[15px] leading-none font-extrabold tracking-[3px] whitespace-nowrap uppercase mix-blend-multiply",
        colors,
        className
      )}
    >
      {children}
    </span>
  );
}
