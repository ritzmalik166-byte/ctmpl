import { cn } from "@/lib/utils/cn";
import { RubberStamp } from "./AuthPad";

export type PassStamp = { label: string; tone: "red" | "green" | "blue" };

type StaffPassProps = {
  /** Header strip: "STAFF PASS" (login) or "NEW JOINEE" (signup). */
  title: string;
  /** Header and lanyard colour. */
  color?: string;
  /** Handwritten name on the pass (placeholder shown when empty). */
  name?: string;
  namePlaceholder?: string;
  /** Typewritten line under the name (email / number). */
  idLine?: string;
  stamps?: PassStamp[];
  /** Change it to make the pass nudge on its lanyard (e.g. on every keystroke). */
  bumpKey?: string | number;
  className?: string;
};

const BARCODE = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2];

/**
 * A staff ID pass on a lanyard, a cousin of the visitor passes on the rail in
 * "The company we keep": drops in from the ceiling, swings gently, nudges when
 * `bumpKey` changes, and takes rubber stamps as you get verified.
 * Fills its (relative) parent; hangs from its top centre.
 */
export function StaffPass({
  title,
  color = "#285f8e",
  name,
  namePlaceholder = "Your name",
  idLine,
  stamps = [],
  bumpKey,
  className,
}: StaffPassProps) {
  const initial = (name?.trim()[0] ?? "").toUpperCase();

  return (
    <div aria-hidden="true" className={cn("absolute inset-x-0 top-0 flex justify-center", className)}>
      <div className="auth-pass-drop">
        <div className="auth-pass-swing">
          <div key={bumpKey} className="auth-pass-bump flex flex-col items-center">
            {/* lanyard: two straps meeting at the clip (long from the ceiling on desktop) */}
            <svg viewBox="0 0 70 200" preserveAspectRatio="none" className="h-[70px] w-[70px] sm:h-[90px] lg:h-[280px]">
              <path d="M0 1L15 0L36 192L55 0H70L43 200H31L0 1Z" fill={color} />
              <path d="M15 0L36 192L55 0" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            </svg>
            {/* metal clip */}
            <span className="relative z-10 -mt-1 h-[22px] w-[38px] rounded-[3px] bg-linear-to-b from-[#e4e2d9] to-[#b2afa5] shadow-[0_2px_3px_rgba(0,0,0,0.2)]" />

            {/* the pass */}
            <div className="relative -mt-2 h-[360px] w-[236px] origin-top overflow-clip rounded-xl bg-[#faf7f0] shadow-[2px_16px_22px_rgba(51,43,37,0.26)] max-lg:scale-[0.72]">
              <span className="absolute inset-x-0 top-0 h-[46px]" style={{ backgroundColor: color }} />
              <span className="absolute top-[7px] left-1/2 h-[7px] w-[34px] -translate-x-1/2 rounded-[4px] bg-[#faf7f0]/85" />
              <p className="absolute top-[20px] w-full text-center font-inter text-[13px] font-extrabold tracking-[2.4px] text-[#faf7f0] uppercase">
                {title}
              </p>

              {/* photo: a paper cut-out of the initial */}
              <div className="absolute top-[62px] left-[20px] flex size-[86px] items-center justify-center rounded-md border-[3px] border-white bg-[linear-gradient(135deg,#f2ded7,#e9c9b8)] shadow-[0_3px_6px_rgba(64,41,20,0.18)]">
                {initial ? (
                  <span className="font-instrument text-[44px] leading-none font-bold text-[#bc6544]">{initial}</span>
                ) : (
                  <svg viewBox="0 0 40 40" className="size-12 text-[#c9a48f]">
                    <circle cx="20" cy="14" r="8" fill="currentColor" />
                    <path d="M5 38c1.5-9 7.5-13 15-13s13.5 4 15 13Z" fill="currentColor" />
                  </svg>
                )}
                {/* folded corner */}
                <span className="absolute -top-[3px] -right-[3px] size-4 bg-[linear-gradient(225deg,#faf7f0_50%,#d9c1ad_50%)]" />
              </div>

              <div className="absolute top-[64px] right-[16px] left-[120px] flex flex-col gap-1.5">
                <span className="font-typewriter text-[9px] font-bold tracking-[1.4px] text-[#9d948c] uppercase">Dept.</span>
                <span className="font-inter text-[12px] leading-tight font-bold text-[#292624]">Creative &amp; Content</span>
                <span className="mt-1 font-typewriter text-[9px] font-bold tracking-[1.4px] text-[#9d948c] uppercase">Floor</span>
                <span className="font-inter text-[12px] leading-tight font-bold text-[#292624]">CTM, Noida</span>
              </div>

              {/* name, handwritten */}
              <p
                className={cn(
                  "absolute top-[164px] right-[18px] left-[20px] truncate border-b-[1.2px] border-[#8fb3d9] pb-0.5 font-caveat text-[30px] leading-[1.1] font-bold",
                  name ? "text-[#2b2825]" : "text-[#b7aea4]"
                )}
              >
                {name?.trim() || namePlaceholder}
              </p>
              <p className="absolute top-[212px] right-[18px] left-[20px] truncate font-typewriter text-[11px] font-bold tracking-[1px] text-[#67625e]">
                {idLine?.trim() || "ID · ———————"}
              </p>

              {/* barcode */}
              <span className="absolute bottom-[34px] left-[20px] flex h-[26px] gap-[2px] overflow-clip">
                {BARCODE.map((w, i) => (
                  <span key={i} className="h-full bg-[#292624]" style={{ width: w }} />
                ))}
              </span>
              <p className="absolute bottom-[14px] left-[20px] font-typewriter text-[9px] tracking-[2px] text-[#9d948c]">
                CTM · 2008 · STAFF
              </p>

              {stamps.map((stamp, i) => (
                <RubberStamp
                  key={stamp.label}
                  tone={stamp.tone}
                  className={cn(
                    // a strip between the ID line and the barcode; the last word lands over the photo
                    "text-[12px] tracking-[2px]",
                    i === 0 && "top-[238px] left-[16px] rotate-[-6deg]",
                    i === 1 && "top-[262px] right-[14px] rotate-[5deg]",
                    i >= 2 && "top-[112px] left-[10px] rotate-[-12deg] text-[17px] tracking-[3px]"
                  )}
                >
                  {stamp.label}
                </RubberStamp>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
