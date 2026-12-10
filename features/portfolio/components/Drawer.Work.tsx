import type { CSSProperties } from "react";
import AudioPlayer, { PlayIcon } from "@/components/website/shared/AudioPlayer";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { cn } from "@/lib/utils/cn";
import type { WorkSample } from "../constants/portfolio.constants";
import { framePosition, PINNED } from "./Drawer.Section";

/** The empty picture slot's icon (Figma "image slot (replace)": a frame with a dot). */
function ImageIcon() {
  return (
    <span aria-hidden="true" className="relative block h-10 w-[52px] rounded-[4px] border-2 border-[#b9a98f]">
      <span className="absolute top-2 left-2.5 size-2.5 rounded-full bg-[#b9a98f]" />
    </span>
  );
}

/**
 * A piece of work pinned up in a drawer: a white card with its picture (a
 * placeholder slot until the real work is added) and a hand-written label.
 * Videos get a play button on the picture.
 */
function WorkCard({ sample }: { sample: WorkSample }) {
  const slot = { aspectRatio: `${sample.width - 24} / ${sample.slot}` } as CSSProperties;
  return (
    <figure
      className={cn(PINNED, "rounded-[6px] bg-index-card p-3 pb-3 shadow-[0_10px_22px_rgb(61_41_20/0.14)] lg:h-(--h) lg:pb-0")}
      style={{ ...framePosition(sample.x, sample.y, sample.rotate, sample.width), "--h": `${sample.height}px` } as CSSProperties}
    >
      <div className="grid w-full place-items-center rounded-[3px] bg-[#e9dfcf]" style={slot}>
        {sample.kind === "video" ? (
          <span className="grid size-14 place-items-center rounded-full bg-white/90 pl-[3px] text-terracotta-deep">
            <PlayIcon />
          </span>
        ) : (
          <ImageIcon />
        )}
      </div>
      <figcaption className={`${HANDWRITING} mt-2.5 px-0.5 text-[21px] leading-[26.5px] font-bold text-marker-navy`}>{sample.label}</figcaption>
    </figure>
  );
}

/** The print ads or the ad films, pinned up as in Figma (desktop); two to a row on tablets, one on phones. */
export function WorkGallery({ samples }: { samples: readonly WorkSample[] }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 lg:block">
      {samples.map((sample) => (
        <WorkCard key={sample.label} sample={sample} />
      ))}
    </div>
  );
}

/** The radio spots: a paper player each, staggered left and right (desktop). */
export function RadioSpots({ spots }: { spots: readonly { title: string; length: string; x: number; y: number; rotate: number }[] }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:block">
      {spots.map((spot) => (
        <div
          key={spot.title}
          className={cn(PINNED, "rounded-[10px] bg-index-card shadow-[0_8px_20px_rgb(61_41_20/0.13)]")}
          style={framePosition(spot.x, spot.y, spot.rotate, 680)}
        >
          <AudioPlayer title={spot.title} length={spot.length} />
        </div>
      ))}
    </div>
  );
}
