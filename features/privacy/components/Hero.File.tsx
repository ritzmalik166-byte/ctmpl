import type { CSSProperties } from "react";
import { Pin } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";
import { LAST_UPDATED, policySections, READ_MINUTES } from "../constants/privacy.constants";

/**
 * The hero's paper-craft scene: the privacy file. A manila folder with three
 * sheets peeking out of it (what we collect, the cookies, your rights), its
 * file label, a red PROTECTED stamp, a brass padlock clipped to its edge, a
 * sticky note and a pencil on the desk. All drawn in CSS/SVG and sized in
 * container units, so it scales with its box on every screen.
 *
 * Motion lives in Hero.Motion (`data-pv-*` hooks): the file lands, the sheets
 * rise out of it, the padlock snaps shut and the stamp thumps down; on a
 * desktop the layers follow the mouse. Hover (desktop + mouse): the sheets fan
 * out, the front of the folder tips open and the padlock unlocks. Click the
 * stamp to stamp it again.
 */

const SHEETS = [
  { label: "Personal data", mark: "Email · Name · Phone", r: -8, rh: -14, x: "7%", y: "-2%", tone: "bg-index-card" },
  { label: "Cookies", mark: "Session · Persistent", r: 6, rh: 11, x: "33%", y: "-5%", tone: "bg-note-blue" },
  { label: "Your rights", mark: "Access · Correct · Delete", r: -1.5, rh: -1, x: "17%", y: "13%", tone: "bg-notepaper" },
] as const;

function HeroFile({ className }: { className?: string }) {
  return (
    <div data-pv-scene className={cn("group/file relative @container aspect-[500/520] w-full select-none", className)}>
      {/* the shadow it casts on the desk */}
      <div aria-hidden="true" className="absolute inset-x-[6%] bottom-[1%] h-[7%] rounded-[50%] bg-[rgb(61_41_20/0.16)] blur-[2.4cqw]" />

      {/* the folder: its back, the sheets, its front (one depth layer, so they move together) */}
      <div data-depth="0.5" className="absolute inset-0 [perspective:140cqw]">
        <div data-pv-folder className="absolute inset-0">
          {/* back of the folder and its tab */}
          <div aria-hidden="true" className="absolute top-[24%] left-[6%] h-[66%] w-[86%] rounded-[2.4cqw] bg-[linear-gradient(170deg,#d9b16f,#c99c58)] shadow-[0_1.6cqw_3cqw_rgb(61_41_20/0.18)]">
            <span className="absolute -top-[6.4cqw] left-[5%] flex h-[7.4cqw] w-[38%] items-center rounded-t-[2cqw] bg-[#d9b16f] px-[3cqw] font-inter text-[2.3cqw] font-bold tracking-[0.35cqw] text-[#7a5326] uppercase">
              CTM · Private
            </span>
          </div>

          {/* the sheets peeking out */}
          {SHEETS.map((s, i) => (
            <div
              key={s.label}
              aria-hidden="true"
              className={cn(
                "absolute h-[56%] w-[58%] origin-bottom [rotate:var(--r)] transition-[rotate,translate] duration-700 ease-[cubic-bezier(.3,1.6,.45,1)] lg:pointer-fine:group-hover/file:[rotate:var(--rh)] lg:pointer-fine:group-hover/file:[translate:0_-4cqw]",
                // phones: the front sheet sits a little lower, clear of the words on the one behind
                i === 2 && "max-sm:mt-[4cqw]",
              )}
              style={{ left: s.x, top: `calc(14% + ${s.y})`, "--r": `${s.r}deg`, "--rh": `${s.rh}deg`, transitionDelay: `${i * 60}ms` } as CSSProperties}
            >
            <div data-pv-sheet className={cn("size-full rounded-[1.2cqw] px-[4.4cqw] pt-[4cqw] shadow-[0_0.8cqw_2cqw_rgb(61_41_20/0.14)]", s.tone)}>
              <p className="font-inter text-[2.2cqw] font-bold tracking-[0.3cqw] text-terracotta-deep uppercase">{s.label}</p>
              <p className="mt-[1.6cqw] inline bg-[linear-gradient(transparent_55%,rgb(251_231_161/0.95)_55%)] text-[3.2cqw] leading-[1.2] font-bold text-ink-warm">{s.mark}</p>
              <span className="mt-[2.4cqw] block h-[16cqw] bg-[repeating-linear-gradient(transparent_0_3cqw,rgb(48_67_92/0.16)_3cqw_3.3cqw)]" />
            </div>
            </div>
          ))}

          {/* the front of the folder: tips open on hover */}
          <div
            data-pv-flap
            className="absolute top-[48%] left-[4%] h-[46%] w-[90%] origin-bottom rounded-[2.4cqw] bg-[linear-gradient(165deg,#ecca8f,#ddb675)] shadow-[0_-0.6cqw_1.6cqw_rgb(61_41_20/0.12),inset_0_0.4cqw_0_rgb(255_255_255/0.35)] transition-[rotate] duration-700 ease-[cubic-bezier(.3,1.5,.45,1)] [rotate:x_0deg] lg:pointer-fine:group-hover/file:[rotate:x_-16deg]"
          >
            {/* the file label */}
            <div className="absolute top-[14%] left-[7%] w-[56%] rounded-[1cqw] bg-index-card px-[3.6cqw] py-[3cqw] shadow-[0_0.6cqw_1.2cqw_rgb(61_41_20/0.12)] [rotate:-1.5deg]">
              <p className="font-inter text-[2cqw] font-bold tracking-[0.3cqw] text-terracotta-deep uppercase">File no. CTM / PP</p>
              <p className="mt-[1cqw] text-[5cqw] leading-[1.05] font-bold text-ink-warm">Privacy Policy</p>
              <p className="mt-[1.6cqw] font-inter text-[2.3cqw] font-medium text-stone">Last updated {LAST_UPDATED.label}</p>
            </div>
            {/* stitched edge */}
            <span aria-hidden="true" className="absolute inset-x-[4%] bottom-[8%] border-b-[0.35cqw] border-dashed border-[rgb(122_83_38/0.35)]" />
          </div>

          {/* the stamp: click to stamp it again */}
          <div className="absolute top-[72%] right-[17%] [rotate:-12deg]">
          <button
            type="button"
            data-pv-stamp
            aria-label="Stamp the file again"
            className="block cursor-pointer rounded-[1.2cqw] border-[0.7cqw] border-double border-brand-red px-[2.6cqw] py-[1.2cqw] font-inter text-[4.2cqw] leading-none font-black tracking-[0.5cqw] text-brand-red opacity-85 mix-blend-multiply focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal-blue"
          >
            Protected
          </button>
          </div>
        </div>
      </div>

      {/* the padlock, clipped to the folder's edge: unlocks on hover */}
      <div data-depth="0.9" className="absolute top-[50%] right-[-1%] w-[15%]">
        <svg data-pv-lock aria-hidden="true" viewBox="0 0 60 78" className="w-full origin-top overflow-visible drop-shadow-[0_1.2cqw_1.2cqw_rgb(61_41_20/0.25)]">
          <defs>
            <linearGradient id="pv-brass" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#e8c46a" />
              <stop offset="0.55" stopColor="#c8a252" />
              <stop offset="1" stopColor="#9c7a34" />
            </linearGradient>
          </defs>
          <g className="transition-transform duration-500 ease-[cubic-bezier(.3,1.8,.45,1)] lg:pointer-fine:group-hover/file:-translate-y-[9px]">
          <g data-pv-shackle>
            <path d="M15 34 V20 a15 15 0 0 1 30 0 V34" fill="none" stroke="#8d8a84" strokeWidth="7" strokeLinecap="round" />
            <path d="M15 34 V20 a15 15 0 0 1 30 0 V34" fill="none" stroke="#d8d4cb" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          </g>
          <rect x="4" y="32" width="52" height="44" rx="8" fill="url(#pv-brass)" />
          <rect x="8" y="36" width="44" height="4" rx="2" fill="#f4dc95" opacity="0.6" />
          <circle cx="30" cy="52" r="5.5" fill="#5b4520" />
          <path d="M27.6 54 h4.8 l1.4 11 h-7.6 z" fill="#5b4520" />
        </svg>
      </div>

      {/* the sticky note */}
      <div data-depth="1.2" className="absolute top-[-3%] right-[-1%] w-[27%] [rotate:6deg]">
        <div data-pv-note className="relative aspect-square rounded-[0.8cqw] bg-note-yellow px-[3.4cqw] pt-[5cqw] shadow-[0_1.4cqw_2cqw_rgb(61_41_20/0.16)]">
          <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
          <p className="text-[6.4cqw] leading-none font-bold text-marker-navy">{policySections.length}</p>
          <p className="mt-[0.6cqw] font-inter text-[2.5cqw] leading-[1.25] font-semibold text-ink-warm">sections, about {READ_MINUTES} minutes to read</p>
        </div>
      </div>

      {/* the pencil on the desk */}
      <div data-depth="1.5" className="absolute bottom-[4%] left-[-3%] w-[60%] [rotate:-9deg] transition-[rotate] duration-500 lg:pointer-fine:group-hover/file:[rotate:-4deg]">
        <div data-pv-pencil aria-hidden="true" className="flex h-[3.6cqw] items-stretch drop-shadow-[0_1cqw_0.8cqw_rgb(61_41_20/0.22)]">
          <span className="w-[7%] rounded-l-[1cqw] bg-[#e9a5a0]" />
          <span className="w-[6%] bg-[repeating-linear-gradient(90deg,#b9b4aa_0_0.5cqw,#d9d4ca_0.5cqw_1cqw)]" />
          <span className="flex-1 bg-[linear-gradient(180deg,#f6cf55_0_33%,#e9b836_33%_66%,#d9a62a_66%)]" />
          <span className="w-[12%] bg-[#ecd3ad] [clip-path:polygon(0_0,100%_50%,0_100%)]">
            <span className="block h-full w-full bg-[#3b3530] [clip-path:polygon(70%_36%,100%_50%,70%_64%)]" />
          </span>
        </div>
      </div>

      {/* a strip of tape holding the file down (not on phones, where it covers the first sheet's words) */}
      <span aria-hidden="true" className="absolute top-[21%] left-[1%] hidden h-[4cqw] w-[17%] bg-tape sm:block shadow-[0_1px_3px_rgb(61_41_20/0.1)] [rotate:-24deg]" />
    </div>
  );
}

export default HeroFile;
