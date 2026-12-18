import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { QUERY, facebook, google, instagram, linkedin, platforms, youtube, type PlatformKey } from "./hero.data";

/** The browser's own size in px; the laptop screen scales it to fit. */
export const BROWSER = { w: 600, h: 383 };

/**
 * The browser on the laptop in the About hero: five tabs (Google, LinkedIn,
 * YouTube, Instagram, Facebook), an address bar and one page per tab. It is
 * drawn still, with the first tab showing; the meeting scene animates it
 * through these hooks:
 *
 * - `data-panel` (one per tab, in `platforms` order), `data-tab`, `data-url`
 * - `data-in`: pieces of a page that deal in when it opens
 * - `data-query`: the typed search
 * - `data-target`: the button the cursor clicks (it gets `data-done`)
 * - `data-cursor`, `data-content`: the pointer and the area it moves in
 * - `data-progress` (the video), `data-heart` (the liked post)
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
              className="group/tab relative flex h-[30px] w-[100px] cursor-pointer items-center gap-1.5 rounded-t-[8px] px-2.5 font-inter text-[11.5px] font-semibold text-[#5b5248] transition-colors duration-300 hover:bg-white/60 data-on:bg-white data-on:text-ink-warm"
            >
              <Favicon k={p.key} />
              <span className="truncate">{p.label}</span>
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
  switch (k) {
    case "google":
      return <GooglePanel />;
    case "linkedin":
      return <LinkedInPanel />;
    case "youtube":
      return <YouTubePanel />;
    case "instagram":
      return <InstagramPanel />;
    case "facebook":
      return <FacebookPanel />;
  }
}

/* ------------------------------------------------------------------ bits */

export function Favicon({ k, className }: { k: PlatformKey; className?: string }) {
  switch (k) {
    case "google":
      return <span aria-hidden="true" className={cn("size-[11px] shrink-0 rounded-full bg-[conic-gradient(#4285f4_0_25%,#34a853_0_50%,#fbbc05_0_75%,#ea4335_0)]", className)} />;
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
  }
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11">
      <path d={dir === "left" ? "M7.5 2.5 4 6l3.5 3.5" : "M4.5 2.5 8 6 4.5 9.5"} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A search pill with the query typed in. */
function SearchBox({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div data-in className={cn("flex h-[30px] min-w-0 items-center gap-2 rounded-full border border-[#e2d9cb] bg-white px-3.5 shadow-[0_2px_6px_rgb(61_41_20/0.08)]", className)}>
      {children}
      <span className="min-w-0 flex-1 truncate font-inter text-[12.5px] text-[#202124]">
        <span data-query>{QUERY}</span>
        <span className="ml-px inline-block h-[13px] w-px translate-y-[2px] bg-[#202124] motion-safe:animate-pulse" />
      </span>
      <svg viewBox="0 0 16 16" width="13" height="13">
        <circle cx="7" cy="7" r="4.6" stroke="#4285f4" strokeWidth="1.8" fill="none" />
        <path d="m10.5 10.5 3.5 3.5" stroke="#4285f4" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** The paper "CTM" tile used as the logo on each platform. */
function CtmTile({ className }: { className?: string }) {
  return (
    <span className={cn("grid grid-cols-2 gap-[2px] rounded-[6px] bg-white p-[3px]", className)}>
      {["#3f5b7f", "#d9483b", "#e8b64a", "#5f8a5a"].map((c) => (
        <span key={c} className="rounded-[2px]" style={{ background: c }} />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ the five pages */

function GooglePanel() {
  const { panel } = google;
  return (
    <div className="h-full bg-white px-5 pt-3.5">
      <div className="flex items-center gap-2.5">
        <span data-in className="size-[22px] shrink-0 rounded-full bg-[conic-gradient(#4285f4_0_25%,#34a853_0_50%,#fbbc05_0_75%,#ea4335_0)] p-[5px]">
          <span className="block size-full rounded-full bg-white" />
        </span>
        <SearchBox className="flex-1" />
      </div>
      <div data-in className="mt-2 flex gap-3.5 border-b border-[#ece6dc] pb-1.5 font-inter text-[10.5px] text-[#70757a]">
        {["All", "Images", "Videos", "News", "Maps"].map((t, i) => (
          <span key={t} className={i === 0 ? "relative font-semibold text-[#1a73e8] after:absolute after:inset-x-0 after:-bottom-[7px] after:h-[2.5px] after:rounded-t after:bg-[#1a73e8]" : ""}>
            {t}
          </span>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_196px] gap-4">
        <div className="min-w-0">
          <div data-in>
            <p className="flex items-center gap-1.5 font-inter text-[10px] text-[#202124]">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#fbe9e4]">
                <CtmTile className="size-3 p-px" />
              </span>
              <span className="leading-tight">
                Creative Thinks Media
                <span className="block text-[9px] text-[#4d5156]">https://{google.site}</span>
              </span>
            </p>
            <p
              data-target
              className="mt-1 inline font-inter text-[14px] leading-[18px] font-medium text-[#1a0dab] decoration-[1.5px] underline-offset-2 transition-colors data-done:text-[#681da8] data-done:underline"
            >
              {google.title}
            </p>
            <p className="mt-1 line-clamp-2 font-inter text-[10.5px] leading-[15px] text-[#4d5156]">{google.snippet}</p>
          </div>
          <div data-in className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-l-2 border-[#ece6dc] pl-2.5">
            {google.sitelinks.map((s) => (
              <span key={s} className="font-inter text-[11px] font-medium text-[#1a0dab]">
                {s}
              </span>
            ))}
          </div>
          <div data-in className="mt-3">
            <p className="font-inter text-[9.5px] text-[#4d5156]">{google.second.url}</p>
            <p className="font-inter text-[12.5px] leading-4 font-medium text-[#1a0dab]">{google.second.title}</p>
          </div>
        </div>

        {/* the knowledge panel */}
        <div data-in className="overflow-hidden rounded-[10px] border border-[#e6ddcf] bg-white shadow-[0_4px_12px_rgb(61_41_20/0.08)]">
          <div className="relative h-[50px] overflow-hidden bg-[linear-gradient(135deg,#3f5b7f,#2e4766)]">
            <span className="absolute right-3 bottom-0 flex items-end gap-1">
              {[22, 34, 28, 40, 18].map((h, i) => (
                <span key={i} className="w-[12px] rounded-t-[2px] bg-[#fbf6ec]/85" style={{ height: h }} />
              ))}
            </span>
            <span className="absolute top-2 left-2.5 size-5 rounded-full bg-[#e8b64a]" />
          </div>
          <div className="px-2.5 pt-2 pb-2.5">
            <p className="font-inter text-[13px] leading-4 font-bold text-[#202124]">{panel.name}</p>
            <p className="mt-0.5 font-inter text-[9.5px] text-[#70757a]">{panel.kind}</p>
            <dl className="mt-1.5 space-y-1 font-inter text-[9.5px] leading-[13px] text-[#3c4043]">
              {panel.rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="inline font-semibold text-[#202124]">{k}: </dt>
                  <dd className="inline">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {panel.stats.map(([n, l]) => (
                <span key={l} className="rounded-[5px] bg-[#f6efe4] py-1 text-center">
                  <span className="block font-inter text-[11px] leading-3 font-bold text-brand-red">{n}</span>
                  <span className="block font-inter text-[8px] text-[#70757a]">{l}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkedInPanel() {
  return (
    <div className="h-full bg-[#f3f0ea] p-3">
      <div data-in className="overflow-hidden rounded-[10px] bg-white shadow-[0_2px_6px_rgb(61_41_20/0.08)]">
        <div className="relative h-[64px] overflow-hidden bg-[linear-gradient(110deg,#2e4766,#3f5b7f_55%,#c2603e)]">
          <span className="absolute -right-4 -bottom-8 size-24 rounded-full bg-[#e8b64a]/80" />
          <span className="absolute right-20 -bottom-6 size-14 rounded-full bg-[#fbf6ec]/25" />
          <span className="absolute top-2.5 left-[92px] font-inter text-[9px] font-bold tracking-[1.2px] whitespace-nowrap text-white/80 uppercase">Best or nothing · since 2008</span>
        </div>
        <div className="relative px-4">
          <CtmTile className="absolute -top-8 left-4 size-[60px] gap-[3px] p-[5px] shadow-[0_4px_10px_rgb(0_0_0/0.18)] ring-2 ring-white" />
          <div className="flex items-end justify-between gap-3 pt-8">
            <div className="min-w-0">
              <p className="font-inter text-[16px] leading-5 font-bold text-[#191919]">{linkedin.name}</p>
              <p className="font-inter text-[10.5px] leading-[15px] text-[#404040]">{linkedin.line}</p>
              <p className="font-inter text-[9.5px] text-[#737373]">{linkedin.handle}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <span
                data-target
                className="group/f relative flex h-[26px] items-center rounded-full bg-[#0a66c2] px-3.5 font-inter text-[11px] font-bold text-white transition-colors duration-300 data-done:bg-white data-done:text-[#0a66c2] data-done:ring-1 data-done:ring-[#0a66c2]"
              >
                <span className="group-data-done/f:hidden">+ Follow</span>
                <span className="hidden group-data-done/f:inline">✓ Following</span>
              </span>
              <span className="flex h-[26px] items-center rounded-full px-3 font-inter text-[11px] font-bold text-[#0a66c2] ring-1 ring-[#0a66c2]">Visit website ↗</span>
            </div>
          </div>
          <div className="mt-2.5 flex gap-4 border-t border-[#ece6dc] font-inter text-[10.5px] font-semibold text-[#5e5e5e]">
            {linkedin.tabs.map((t) => (
              <span key={t} className={cn("py-1.5", t === "About" && "border-b-2 border-[#057642] text-[#057642]")}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div data-in className="mt-2.5 rounded-[10px] bg-white px-4 py-2.5 shadow-[0_2px_6px_rgb(61_41_20/0.08)]">
        <p className="font-inter text-[11.5px] font-bold text-[#191919]">About</p>
        <p className="mt-1 line-clamp-2 font-inter text-[10px] leading-[14.5px] text-[#404040]">{linkedin.about}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {linkedin.chips.map((c) => (
            <span key={c} className="rounded-full bg-[#eef3f8] px-2 py-0.5 font-inter text-[9.5px] font-semibold text-[#0a66c2]">
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function YouTubePanel() {
  return (
    <div className="h-full bg-white px-4 pt-3">
      <div className="flex items-center gap-2.5">
        <span data-in className="flex h-[18px] w-[26px] shrink-0 items-center justify-center rounded-[5px] bg-[#e62117]">
          <span className="ml-0.5 size-0 border-y-[4.5px] border-l-[7px] border-y-transparent border-l-white" />
        </span>
        <SearchBox className="w-[340px]" />
        <CtmTile className="ml-auto size-[24px] rounded-full p-[4px]" />
      </div>
      <div className="mt-2.5 grid grid-cols-[330px_minmax(0,1fr)] gap-3.5">
        <div>
          <div data-in className="relative aspect-video overflow-hidden rounded-[8px] bg-[#efcda9]">
            {/* the film's poster: a paper skyline and the agency's name */}
            <span className="absolute inset-x-0 bottom-0 flex h-[46%] items-end gap-[3%] px-[5%]">
              {[50, 78, 62, 92, 56, 70, 44].map((h, i) => (
                <span key={i} className="flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: i % 2 ? "#3f5b7f" : "#2e4766" }} />
              ))}
            </span>
            <span className="absolute top-[12%] right-[12%] aspect-square h-[24%] rounded-full bg-[#e8b64a]" />
            <span className="absolute top-[14%] left-[6%] font-instrument text-[19px] leading-5 font-bold text-ink-warm">
              Creative Thinks
              <br />
              <span className="text-brand-red">Media</span>
            </span>
            <span className="absolute top-1/2 left-1/2 flex h-[34px] w-[48px] -translate-1/2 items-center justify-center rounded-[10px] bg-[#e62117] shadow-[0_4px_10px_rgb(0_0_0/0.25)]">
              <span className="ml-1 size-0 border-y-[8px] border-l-[13px] border-y-transparent border-l-white" />
            </span>
            <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/35">
              <span data-progress className="block h-full w-full origin-left scale-x-[0.3] bg-[#e62117]" />
            </span>
          </div>
          <p data-in className="mt-1.5 truncate font-inter text-[12.5px] leading-4 font-bold text-[#0f0f0f]">
            {youtube.title}
          </p>
          <div data-in className="mt-1.5 flex items-center gap-2">
            <CtmTile className="size-[26px] shrink-0 rounded-full p-[4px]" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-inter text-[10.5px] leading-[13px] font-bold text-[#0f0f0f]">{youtube.channel}</span>
              <span className="block font-inter text-[9px] text-[#606060]">Creative Thinks Media · Noida</span>
            </span>
            <span
              data-target
              className="group/s flex h-[24px] shrink-0 items-center rounded-full bg-[#0f0f0f] px-3 font-inter text-[10.5px] font-bold text-white transition-colors duration-300 data-done:bg-[#f2f2f2] data-done:text-[#0f0f0f]"
            >
              <span className="group-data-done/s:hidden">Subscribe</span>
              <span className="hidden group-data-done/s:inline">Subscribed</span>
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <p data-in className="font-inter text-[10px] font-bold text-[#0f0f0f]">
            Up next
          </p>
          {youtube.next.map((v) => (
            <div key={v.tag} data-in className="flex gap-2">
              <span className="relative flex h-[38px] w-[66px] shrink-0 items-end overflow-hidden rounded-[5px] p-1" style={{ background: v.tint }}>
                <span className="rounded-[2px] bg-black/55 px-1 font-inter text-[8px] leading-[11px] font-semibold text-white">{v.tag}</span>
              </span>
              <span className="line-clamp-2 font-inter text-[9.5px] leading-[12.5px] font-semibold text-[#0f0f0f]">{v.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const IG_RING = "bg-[conic-gradient(from_200deg,#fdcb52,#fd5949,#d6249f,#285aeb,#fdcb52)]";

function InstagramPanel() {
  return (
    <div className="h-full bg-white px-5 pt-2.5">
      <div data-in className="flex items-center justify-between border-b border-[#efefef] pb-1.5">
        <span className="font-instrument text-[18px] leading-none font-semibold italic tracking-[-0.4px] text-[#262626]">Instagram</span>
        <span className="flex items-center gap-3 text-[#262626]">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 4 3 11l7 2.5L12.5 21z" strokeLinejoin="round" />
          </svg>
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-5">
        <span data-in className={cn("shrink-0 rounded-full p-[3px]", IG_RING)}>
          <span className="block rounded-full bg-white p-[3px]">
            <CtmTile className="size-[52px] rounded-full p-[9px]" />
          </span>
        </span>
        <div data-in className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-inter text-[14px] font-semibold text-[#262626]">{instagram.handle}</p>
            <span className="flex size-[13px] items-center justify-center rounded-full bg-[#0095f6] text-[8px] leading-none text-white">✓</span>
            <span
              data-target
              className="group/i ml-1.5 flex h-[24px] items-center rounded-[7px] bg-[#0095f6] px-4 font-inter text-[11px] font-semibold text-white transition-colors duration-300 data-done:bg-[#efefef] data-done:text-[#262626]"
            >
              <span className="group-data-done/i:hidden">Follow</span>
              <span className="hidden group-data-done/i:inline">Following</span>
            </span>
            <span className="flex h-[24px] items-center rounded-[7px] bg-[#efefef] px-3 font-inter text-[11px] font-semibold text-[#262626]">Message</span>
          </div>
          <p className="mt-1 font-inter text-[11px] font-semibold text-[#262626]">{instagram.name}</p>
          {instagram.bio.map((b) => (
            <p key={b} className="font-inter text-[10px] leading-[14px] text-[#262626]">
              {b}
            </p>
          ))}
        </div>
      </div>

      <div data-in className="mt-2.5 flex gap-4">
        {instagram.highlights.map((h) => (
          <span key={h.label} className="flex w-[46px] flex-col items-center gap-1">
            <span className="rounded-full p-[2px] ring-1 ring-[#dbdbdb]">
              <span className="block size-[28px] rounded-full" style={{ background: h.tint }} />
            </span>
            <span className="font-inter text-[9px] font-medium text-[#262626]">{h.label}</span>
          </span>
        ))}
      </div>

      <div data-in className="mt-2 flex justify-center gap-10 border-t border-[#efefef] pt-1.5 font-inter text-[9px] font-semibold tracking-[1px] text-[#8e8e8e] uppercase">
        <span className="text-[#262626]">Posts</span>
        <span>Reels</span>
        <span>Tagged</span>
      </div>
      <div className="mt-1.5 grid grid-cols-6 gap-1">
        {instagram.posts.map((p, i) => (
          <span key={i} data-in className="relative flex h-[74px] items-center justify-center overflow-hidden p-1.5 text-center" style={{ background: p.tint, color: p.ink }}>
            {"text" in p ? (
              <span className="font-instrument text-[13px] leading-[14px] font-bold">{p.text}</span>
            ) : (
              <PostMark mark={p.mark} />
            )}
            {i === 1 && (
              <span data-heart className="absolute inset-0 flex scale-0 items-center justify-center opacity-0">
                <svg viewBox="0 0 24 24" width="40" height="40">
                  <path d="M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.9A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11Z" fill="#fff" stroke="#ed4956" strokeWidth="1.2" />
                </svg>
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function PostMark({ mark }: { mark: "play" | "radio" | "news" }) {
  if (mark === "play")
    return (
      <span className="flex size-[34px] items-center justify-center rounded-full bg-[#fbf6ec]">
        <span className="ml-1 size-0 border-y-[8px] border-l-[12px] border-y-transparent border-l-[#d9483b]" />
      </span>
    );
  if (mark === "radio")
    return (
      <span className="relative flex h-[34px] w-[48px] flex-col justify-center gap-[3px] rounded-[6px] bg-[#e8b64a] px-2">
        {[0, 1, 2].map((k) => (
          <span key={k} className="h-[2px] w-[60%] rounded-full bg-[#2a231d]/70" />
        ))}
        <span className="absolute top-1/2 right-1.5 size-[10px] -translate-y-1/2 rounded-full bg-[#fbf6ec]" />
      </span>
    );
  return (
    <span className="flex h-[40px] w-[50px] flex-col gap-[3px] rounded-[3px] bg-white p-1.5 shadow-[0_2px_4px_rgb(0_0_0/0.12)]">
      <span className="h-[4px] w-full rounded-[1px] bg-[#2a231d]" />
      <span className="h-[12px] w-[55%] rounded-[1px] bg-[#c99c6b]" />
      <span className="h-[2px] w-full rounded-full bg-[#2a231d]/40" />
      <span className="h-[2px] w-[80%] rounded-full bg-[#2a231d]/40" />
    </span>
  );
}

function FacebookPanel() {
  return (
    <div className="h-full bg-[#f0f2f5]">
      <div data-in className="flex h-[30px] items-center gap-2 bg-white px-4 shadow-[0_1px_2px_rgb(0_0_0/0.08)]">
        <span className="font-inter text-[17px] leading-none font-extrabold tracking-[-0.6px] text-[#1877f2]">facebook</span>
        <span className="ml-1 flex h-[20px] w-[150px] items-center gap-1.5 rounded-full bg-[#f0f2f5] px-2.5 font-inter text-[9.5px] text-[#65676b]">
          <svg viewBox="0 0 16 16" width="9" height="9">
            <circle cx="7" cy="7" r="4.6" stroke="#65676b" strokeWidth="1.8" fill="none" />
            <path d="m10.5 10.5 3.5 3.5" stroke="#65676b" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Search Facebook
        </span>
      </div>
      <div data-in className="mx-3 overflow-hidden rounded-b-[10px] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.1)]">
        <div className="relative h-[66px] overflow-hidden bg-[linear-gradient(100deg,#e8b64a,#c2603e_55%,#2e4766)]">
          <span className="absolute -bottom-10 left-[40%] size-24 rounded-full bg-[#fbf6ec]/25" />
          <span className="absolute right-4 bottom-2.5 font-inter text-[9px] font-bold tracking-[1.2px] text-white/85 uppercase">Under one roof since 2008</span>
        </div>
        <div className="relative flex items-end gap-3 px-4 pb-2">
          <span className="-mt-7 shrink-0 rounded-full bg-white p-[3px] shadow-[0_2px_6px_rgb(0_0_0/0.15)]">
            <CtmTile className="size-[56px] rounded-full p-[10px]" />
          </span>
          <div className="min-w-0 flex-1 pt-1.5">
            <p className="font-inter text-[15px] leading-[18px] font-bold text-[#050505]">{facebook.name}</p>
            <p className="font-inter text-[9.5px] text-[#65676b]">{facebook.kind}</p>
          </div>
          <span
            data-target
            className="group/l flex h-[24px] shrink-0 items-center gap-1 rounded-[6px] bg-[#e4e6eb] px-3 font-inter text-[11px] font-semibold text-[#050505] transition-colors duration-300 data-done:bg-[#1877f2] data-done:text-white"
          >
            <svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor">
              <path d="M2 7h2.5v7H2zM6 14V7.2l2.6-5c1.2 0 1.9.8 1.7 2L9.8 6H13a1.3 1.3 0 0 1 1.3 1.5l-.9 5.3A1.5 1.5 0 0 1 11.9 14z" />
            </svg>
            <span className="group-data-done/l:hidden">Like</span>
            <span className="hidden group-data-done/l:inline">Liked</span>
          </span>
          <span className="flex h-[24px] shrink-0 items-center rounded-[6px] bg-[#1877f2] px-3 font-inter text-[11px] font-semibold text-white">Message</span>
        </div>
        <div className="flex gap-4 border-t border-[#e4e6eb] px-4 font-inter text-[10px] font-semibold text-[#65676b]">
          {facebook.tabs.map((t, i) => (
            <span key={t} className={cn("py-1.5", i === 0 && "border-b-2 border-[#1877f2] text-[#1877f2]")}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="mx-3 mt-2 grid grid-cols-[170px_minmax(0,1fr)] gap-2">
        <div data-in className="rounded-[10px] bg-white px-3 py-2 shadow-[0_1px_2px_rgb(0_0_0/0.1)]">
          <p className="font-inter text-[11px] font-bold text-[#050505]">Intro</p>
          <dl className="mt-1 space-y-1 font-inter text-[9px] leading-[12px] text-[#050505]">
            {facebook.intro.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[8px] font-semibold tracking-[0.6px] text-[#65676b] uppercase">{k}</dt>
                <dd className="truncate">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div data-in className="rounded-[10px] bg-white px-3 py-2 shadow-[0_1px_2px_rgb(0_0_0/0.1)]">
          <div className="flex items-center gap-2">
            <CtmTile className="size-[22px] shrink-0 rounded-full p-[4px] ring-1 ring-[#e4e6eb]" />
            <span>
              <span className="block font-inter text-[10.5px] leading-[12px] font-bold text-[#050505]">{facebook.name}</span>
              <span className="block font-inter text-[8.5px] text-[#65676b]">Pinned post</span>
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 font-inter text-[10px] leading-[13.5px] text-[#050505]">{facebook.post}</p>
          <div className="mt-1.5 flex gap-4 border-t border-[#e4e6eb] pt-1 font-inter text-[9.5px] font-semibold text-[#65676b]">
            <span>Like</span>
            <span>Comment</span>
            <span>Share</span>
          </div>
        </div>
      </div>
    </div>
  );
}
