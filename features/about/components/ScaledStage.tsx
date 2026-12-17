import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type ScaledStageProps = {
  /** The artwork's size in Figma px; children are placed in these px. */
  width: number;
  height: number;
  className?: string;
  children: ReactNode;
};

/**
 * A piece of Figma artwork drawn 1:1 in its own px, shrunk to fit narrower
 * screens. The stage takes the width it is given (never more than `width`)
 * and scales its contents down with it, in CSS only: the scale is the ratio
 * of the stage's width to the artwork's, `tan(atan2(100cqw, width))`.
 */
function ScaledStage({ width, height, className, children }: ScaledStageProps) {
  // (on wide pages, from 1450px, it may grow up to --hs times its size: see globals.css)
  const outer = { aspectRatio: `${width} / ${height}`, maxWidth: `calc(${width}px * var(--hs))` } as CSSProperties;
  const inner = { width, height, scale: `min(var(--hs), tan(atan2(100cqw, ${width}px)))` } as CSSProperties;

  return (
    <div className={cn("@container relative w-full", className)} style={outer}>
      <div className="absolute top-0 left-0 origin-top-left" style={inner}>
        {children}
      </div>
    </div>
  );
}

export default ScaledStage;
