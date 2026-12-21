import { cn } from "@/lib/utils/cn";

export type ContactKind = "visit" | "call" | "email";


/**
 * The hand-inked doodle in each Contact info card's corner: a folded map with
 * its pin, a ringing handset, an envelope. Strokes carry "data-ci-draw" so the
 * reveal can ink them on; on hover the pin hops, the phone rings and its waves
 * pulse, the envelope's flap folds open and the letter rises out.
 */
function ContactIcon({ kind, paper, className }: { kind: ContactKind; paper: string; className?: string }) {
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1 } as const;

  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" className={cn("overflow-visible text-terracotta-deep", className)}>
      {kind === "visit" && (
        <>
          <path data-ci-draw {...stroke} d="M6 40 L18 35 L30 40 L42 35 L50 38 L50 52 L42 49 L30 54 L18 49 L6 54 Z" />
          <path data-ci-draw {...stroke} strokeWidth={1.6} d="M18 35 V49 M30 40 V54 M42 35 V49" />
          <path
            data-ci-draw
            {...stroke}
            strokeWidth={1.6}
            strokeDasharray="0.04 0.05"
            d="M11 47 C 17 44, 22 50, 28 44"
            className={cn("opacity-0 transition-opacity duration-300", "lg:pointer-fine:group-hover/card:opacity-100")}
          />
          <g className={cn("[transform-box:fill-box] origin-bottom", "lg:pointer-fine:group-hover/card:animate-[ci-hop_0.9s_ease-in-out_infinite]")}>
            <path data-ci-draw {...stroke} d="M28 6 C 21.4 6 17 10.6 17 16.4 C 17 24 28 34 28 34 C 28 34 39 24 39 16.4 C 39 10.6 34.6 6 28 6 Z" className="fill-[rgb(194_96_62/0.12)]" />
            <circle data-ci-draw {...stroke} cx="28" cy="16.5" r="3.8" />
          </g>
        </>
      )}

      {kind === "call" && (
        <>
          <g className={cn("[transform-box:fill-box] origin-center", "lg:pointer-fine:group-hover/card:animate-[ci-ring_1.1s_ease-in-out_infinite]")}>
            <path
              data-ci-draw
              {...stroke}
              d="M17 9 C 14 9 9 13 9 18 C 9 33 23 47 38 47 C 43 47 47 42 47 39 L 46 35 L 38 31 L 33.5 35.5 C 28 33 23 28 20.5 22.5 L 25 18 L 21 10 Z"
              className="fill-[rgb(194_96_62/0.12)]"
            />
          </g>
          <path data-ci-draw {...stroke} d="M33 13 A 10 10 0 0 1 43 23" className={cn("lg:pointer-fine:group-hover/card:animate-[ci-wave_1.1s_ease-out_infinite]")} />
          <path data-ci-draw {...stroke} d="M33 5 A 18 18 0 0 1 51 23" className={cn("lg:pointer-fine:group-hover/card:animate-[ci-wave_1.1s_ease-out_0.18s_infinite]")} />
        </>
      )}

      {kind === "email" && (
        <>
          {/* the flap once opened: folded up behind the letter */}
          <path
            {...stroke}
            pathLength={undefined}
            d="M6 22 L28 8 L50 22 Z"
            className={cn(paper, "[transform-box:fill-box] origin-bottom [scale:1_0] transition-[scale] duration-200", "lg:pointer-fine:group-hover/card:[scale:1_1] lg:pointer-fine:group-hover/card:delay-200")}
          />
          {/* the letter, tucked in until hover lifts it out */}
          <g className={cn("transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)]", "lg:pointer-fine:group-hover/card:-translate-y-[13px] lg:pointer-fine:group-hover/card:delay-300")}>
            <rect data-ci-draw {...stroke} x="14" y="20" width="28" height="22" rx="1.5" className="fill-white" />
            <path data-ci-draw {...stroke} strokeWidth={1.6} d="M19 26 H37 M19 31 H33" />
          </g>
          <path data-ci-draw {...stroke} d="M6 22 V47 A3 3 0 0 0 9 50 H47 A3 3 0 0 0 50 47 V22" className={paper} />
          <path data-ci-draw {...stroke} strokeWidth={1.6} d="M6 48 L24 34 M50 48 L32 34" />
          {/* the closed flap, folding away on hover */}
          <path
            data-ci-draw
            {...stroke}
            d="M6 22 L28 37 L50 22 Z"
            className={cn(paper, "[transform-box:fill-box] origin-top transition-[scale] duration-200", "lg:pointer-fine:group-hover/card:[scale:1_0]")}
          />
        </>
      )}
    </svg>
  );
}

export default ContactIcon;
