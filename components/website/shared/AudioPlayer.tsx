import { cn } from "@/lib/utils/cn";

/**
 * The paper audio player (Figma "audio player · …" on the Portfolio radio
 * drawer and the Podcasts episodes): a round play button, the title, a
 * waveform whose played part is in terracotta, and the length.
 * Not wired to audio yet: the button is where playback will hook in.
 */

/** The waveform's bar heights (Figma px; every bar is 4 px wide, 7 px apart, centred on one line). */
const BARS = [
  6, 26.8, 16.6, 22.7, 17.9, 26.4, 18.6, 20.1, 27.5, 13.1, 26.3, 14.7, 24, 11, 29.5, 12.5, 24.8, 22.5, 19.1, 22.9, 21.5, 22.4, 14.3,
  29.7, 6.7, 26.9, 15.9, 22.9, 17.2, 26.8, 18.1, 20.7, 27.1, 13.8, 26.1, 15.4, 24, 10.2, 29.7, 11.8, 25.2, 21.9, 19.6, 22.4, 22.1, 22.1,
  15, 29.6, 7.5, 27, 15.2, 23.2, 16.6, 27.2, 17.5, 21.2, 26.7, 14.5, 25.8, 16.1, 23.9, 9.5, 29.8, 11.1, 25.5, 21.3, 20.1, 21.9, 22.7,
  21.7, 15.7,
];
/** How many bars are already played (terracotta). */
const PLAYED = 14;

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 20" aria-hidden="true" className={cn("h-5 w-[18px]", className)}>
      <path d="M1 1.2 17 10 1 18.8Z" fill="currentColor" stroke="#000" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

type AudioPlayerProps = {
  title: string;
  length: string;
  /** Bars to draw: 71 fill the Portfolio's 680 px player, 39 the Podcasts' 456 px one. */
  bars?: number;
  className?: string;
};

function AudioPlayer({ title, length, bars = BARS.length, className }: AudioPlayerProps) {
  return (
    <div className={cn("relative flex h-[120px] items-center gap-[18px] rounded-[10px] px-5", className)}>
      <button
        type="button"
        aria-label={`Play ${title}`}
        className="grid size-14 shrink-0 place-items-center rounded-full bg-terracotta-deep pl-[3px] text-white transition-transform active:scale-95"
      >
        <PlayIcon />
      </button>

      <div className="min-w-0 flex-1 self-start pt-6">
        <p className="truncate text-[17px] leading-[21px] font-bold text-ink-warm">{title}</p>
        <div className="mt-[18px] flex items-center gap-8">
          <div aria-hidden="true" className="flex h-[30px] min-w-0 items-center gap-[3px] overflow-hidden">
            {BARS.slice(0, bars).map((height, index) => (
              <span
                key={index}
                className={cn("w-1 shrink-0 rounded-[2px]", index < PLAYED ? "bg-terracotta-deep" : "bg-[#d8c9b2]")}
                style={{ height }}
              />
            ))}
          </div>
          <span className="shrink-0 font-typewriter text-xs leading-[13.5px] font-bold text-stone">{length}</span>
        </div>
      </div>
    </div>
  );
}

export default AudioPlayer;
