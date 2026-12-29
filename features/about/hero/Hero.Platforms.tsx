import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { platforms, screens, type PlatformKey } from "./hero.data";

/** The browser's own size in px; the laptop screen scales it to fit. */
export const BROWSER = { w: 600, h: 383 };

/**
 * The browser on the laptop in the About hero: six tabs (Google, LinkedIn,
 * YouTube, Instagram, Facebook, X), an address bar and one page per tab, each a
 * screenshot of the real page. It is
 * drawn still, with the first tab showing; the meeting scene animates it
 * through these hooks:
 *
 * - `data-panel` (one per tab, in `platforms` order), `data-tab`, `data-url`
 * - `data-page`: the page itself, taller than the window, which scrolls
 * - `data-target`: what the cursor clicks (it gets `data-done`)
 * - `data-cursor`, `data-content`: the pointer and the area it moves in
 * - `data-heart` (the liked post)
 *
 * Only the tabs follow `active`: the scene shows and hides the pages and types
 * the address itself, so React leaves those alone after the first render.
 * The tabs can be clicked too (`onPick`); the scene's chips below the picture
 * are the keyboard-reachable version, so the screen is hidden from assistive tech.
 */
export function Browser({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <div aria-hidden="true" className="flex size-full flex-col overflow-hidden bg-white" style={{ width: BROWSER.w, height: BROWSER.h }}>
      <div className="relative shrink-0 bg-[#efe6d6] pt-1.5">
        <span className="absolute top-[13px] left-3 flex gap-1.5">
          {["#d9483b", "#e8b64a", "#9fb59a"].map((c) => (
            <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
          ))}
        </span>
        <div className="flex items-end gap-1 pl-[62px]">
          {platforms.map((p, i) => (
            <button
              key={p.key}
              type="button"
              tabIndex={-1}
              data-tab={i}
              data-on={active === i ? "" : undefined}
              onClick={() => onPick(i)}
              className="group/tab relative flex h-[30px] cursor-pointer items-center gap-1.5 rounded-t-[8px] px-2.5 font-inter text-[11.5px] font-semibold text-[#5b5248] transition-colors duration-300 hover:bg-white/60 data-on:bg-white data-on:text-ink-warm"
            >
              <Favicon k={p.key} />
              {/* X's logo is its name: written out too, it reads "X X" */}
              {p.key !== "x" && <span className="truncate">{p.label}</span>}
              <span className="absolute inset-x-2 bottom-0 h-[2.5px] origin-left scale-x-0 rounded-full bg-brand-red transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-data-on/tab:scale-x-100" />
            </button>
          ))}
        </div>
      </div>
      <div className="flex h-[30px] shrink-0 items-center gap-2 border-b border-[#eee4d4] bg-white px-4">
        <span className="flex gap-2 text-[#b3a794]">
          <Arrow dir="left" />
          <Arrow dir="right" />
        </span>
        <div className="flex h-[21px] min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[#f4ede2] px-3 font-inter text-[10.5px] text-[#6d655c]">
          <svg viewBox="0 0 12 12" width="9" height="9">
            <rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="#8f8478" />
            <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" stroke="#8f8478" strokeWidth="1.4" fill="none" />
          </svg>
          {/* the scene types each address in: React never changes this text */}
          <span data-url className="truncate">
            {platforms[0].url}
          </span>
        </div>
      </div>
      <div data-content className="relative min-h-0 flex-1 overflow-hidden">
        {platforms.map((p, i) => (
          <div key={p.key} data-panel={p.key} className="absolute inset-0" style={i === 0 ? undefined : { opacity: 0, visibility: "hidden" }}>
            <Panel k={p.key} />
          </div>
        ))}
        <span data-cursor className="pointer-events-none absolute top-0 left-0 z-20 opacity-0 drop-shadow-[0_3px_3px_rgb(0_0_0/0.3)]">
          <svg viewBox="0 0 20 24" width="18" height="22">
            <path d="M2 2 L2 19 L7 14.5 L10.5 22 L13.5 20.6 L10 13.2 L16.5 13 Z" fill="#fffdf7" stroke="#2a231d" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function Panel({ k }: { k: PlatformKey }) {
  const { shot, target } = screens[k];
  const [left, top, width, height] = target;
  return (
    <div data-page className="relative w-full">
      {/* (asked for at twice its width: the screen pops out to 2.1 times its size) */}
      <Image src={shot} alt="" sizes="1260px" className="block h-auto w-full" />
      <span
        data-target
        className="absolute rounded-[5px] bg-[#1a73e8]/0 ring-[#1a73e8]/0 transition-[background-color,box-shadow] duration-300 data-done:bg-[#1a73e8]/10 data-done:ring-2 data-done:ring-[#1a73e8]/60"
        style={{ left, top, width, height }}
      >
        {k === "instagram" && (
          <span data-heart className="absolute inset-0 flex scale-0 items-center justify-center opacity-0">
            <svg viewBox="0 0 24 24" width="64" height="64">
              <path d="M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.9A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11Z" fill="#fff" stroke="#ed4956" strokeWidth="1.2" />
            </svg>
          </span>
        )}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ bits */

export function Favicon({ k, className }: { k: PlatformKey; className?: string }) {
  switch (k) {
    case "google":
      return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className={cn("size-[12px] shrink-0", className)}>
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
      );
    case "linkedin":
      return (
        <span aria-hidden="true" className={cn("flex size-[12px] shrink-0 items-center justify-center rounded-[2.5px] bg-[#0a66c2] font-inter text-[8px] leading-none font-bold text-white", className)}>
          in
        </span>
      );
    case "youtube":
      return (
        <span aria-hidden="true" className={cn("flex h-[10px] w-[14px] shrink-0 items-center justify-center rounded-[3px] bg-[#e62117]", className)}>
          <span className="ml-px size-0 border-y-[2.5px] border-l-[4px] border-y-transparent border-l-white" />
        </span>
      );
    case "instagram":
      return (
        <span aria-hidden="true" className={cn("relative size-[12px] shrink-0 rounded-[3.5px] bg-[radial-gradient(circle_at_30%_110%,#fdcb52_0_25%,#fd5949_45%,#d6249f_65%,#285aeb_95%)]", className)}>
          <span className="absolute inset-[2.5px] rounded-full border-[1.5px] border-white" />
        </span>
      );
    case "facebook":
      return (
        <span aria-hidden="true" className={cn("flex size-[12px] shrink-0 items-end justify-center overflow-hidden rounded-full bg-[#1877f2] font-inter text-[10px] leading-[10px] font-bold text-white", className)}>
          f
        </span>
      );
    case "x":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="#0f1419" className={cn("size-[11px] shrink-0", className)}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11">
      <path d={dir === "left" ? "M7.5 2.5 4 6l3.5 3.5" : "M4.5 2.5 8 6 4.5 9.5"} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
