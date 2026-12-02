"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { CrumpleButton } from "@/components/ui/CrumpleButton";
import { PaperLoader } from "@/components/ui/PaperLoader";

/** Typewriter caps, as the booking pad's NAME / EMAIL labels. */
export const padLabel = "font-typewriter text-[10.5px] leading-[12px] font-bold tracking-[1.6px] text-[#67625e] uppercase";

const inputBase =
  "h-[40px] w-full border-b-[1.2px] border-[#8fb3d9] bg-transparent pt-[6px] pl-[2px] font-caveat text-[22px] leading-[26px] font-bold text-[#2b2825] outline-none transition-colors placeholder:font-normal placeholder:text-[#a39a90] focus:border-[#d16a42] disabled:text-[#78716c] aria-invalid:border-[#e05a47]";

/** A labelled, handwritten field on blue rule (with an optional prefix and a show/hide toggle for passwords). */
export function PadField({
  label,
  error,
  prefix,
  className,
  type = "text",
  ...input
}: ComponentProps<"input"> & { label: string; error?: string; prefix?: string }) {
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("flex flex-col pt-[14px]", className)}>
      <label htmlFor={id} className={padLabel}>
        {label}
      </label>
      <div className="relative flex items-end">
        {prefix && (
          <span className="mr-2 mb-[7px] shrink-0 rounded-sm bg-[#f2ead9] px-1.5 py-0.5 font-typewriter text-[12px] font-bold text-[#67625e]">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={isPassword && reveal ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(inputBase, isPassword && "pr-14")}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide password" : "Show password"}
            className="absolute right-0 bottom-[8px] cursor-pointer font-typewriter text-[10px] font-bold tracking-[1.4px] text-[#2b6391] uppercase hover:text-[#d16a42]"
          >
            {reveal ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 font-caveat text-[18px] leading-tight font-bold text-[#c7412f]">
          {error}
        </p>
      )}
    </div>
  );
}

/** The pad's paper-plane pill: two-tone burnt orange, paper crumple on hover, paper loader while busy. */
export function PadButton({
  busy,
  busyLabel,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { busy?: boolean; busyLabel?: string }) {
  return (
    <CrumpleButton
      aria-busy={busy}
      disabled={busy || props.disabled}
      crumple={!busy}
      chunkColors={["#d16a42", "var(--color-paper-cream)", "#b95534"]}
      className={cn(
        "flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-clip rounded-full bg-[linear-gradient(100deg,#d16a42_50%,#b95534_50.3%)] font-inter text-[15px] font-bold whitespace-nowrap text-white shadow-[0_6px_10px_rgba(64,41,20,0.25)] transition-[scale,translate] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue active:scale-[0.99] disabled:cursor-wait disabled:brightness-95 data-flipped:bg-paper-cream data-flipped:bg-none data-flipped:text-ink-soft data-flipped:shadow-[inset_0_0_0_1.5px_#d16a42]",
        className
      )}
      {...props}
    >
      {busy ? (
        <>
          <PaperLoader />
          {busyLabel}
        </>
      ) : (
        <>
          {children}
          <svg aria-hidden="true" viewBox="0 0 18 18" className="size-[18px]">
            <path
              d="M16.5 1.5 8.25 9.75M16.5 1.5l-5.25 15-3-6.75-6.75-3 15-5.25Z"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}
    </CrumpleButton>
  );
}

/** A small typewriter text button (resend, change, start over). */
export function PadLinkButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-pointer font-typewriter text-[11px] font-bold tracking-[1.4px] text-[#2b6391] uppercase underline decoration-[#8fb3d9] decoration-[1.5px] underline-offset-4 transition-colors hover:text-[#d16a42] hover:decoration-[#d16a42] disabled:cursor-default disabled:text-[#a39a90] disabled:no-underline",
        className
      )}
      {...props}
    />
  );
}

/** A sticky note taped to the pad: tips (yellow), problems (pink, shakes in) and good news (green). */
export function StickyNote({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  const look = {
    info: "bg-[#fbe9a6] text-[#4a3b17] rotate-[-1.2deg]",
    error: "auth-note-shake bg-[#f9d6cc] text-[#8f2a1c] rotate-[0.8deg]",
    success: "bg-[#d6ecd2] text-[#1f5a32] rotate-[-0.6deg]",
  }[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("relative mt-5 px-4 pt-4 pb-3 font-caveat text-[20px] leading-[1.15] font-bold shadow-[0_6px_10px_-4px_rgba(64,41,20,0.35)]", look)}
    >
      {/* tape */}
      <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#fffaf0]/70 shadow-[0_1px_2px_rgba(64,41,20,0.12)]" />
      {children}
    </div>
  );
}

/**
 * Six paper tiles for a one-time code: typing moves on, backspace moves back,
 * pasting a code fills them all. Calls `onComplete` once all six are in.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, 6);
    onChange(clean);
    if (clean.length === 6) onComplete?.(clean);
    return clean;
  };

  return (
    <div className="mt-2 flex gap-2 sm:gap-3" role="group" aria-label="One-time code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          maxLength={i === 0 ? 6 : 1}
          autoFocus={i === 0}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const typed = e.currentTarget.value.replace(/\D/g, "");
            if (!typed) return;
            if (typed.length > 1) {
              // autofill / paste into one box
              const filled = commit(typed);
              refs.current[Math.min(filled.length, 5)]?.focus();
              return;
            }
            const next = (value.slice(0, i) + typed + value.slice(i + 1)).slice(0, 6);
            commit(next);
            refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              if (digit) onChange(value.slice(0, i) + value.slice(i + 1));
              else if (i > 0) {
                onChange(value.slice(0, i - 1) + value.slice(i));
                refs.current[i - 1]?.focus();
              }
            } else if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
            else if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            e.preventDefault();
            const filled = commit(e.clipboardData.getData("text"));
            refs.current[Math.min(filled.length, 5)]?.focus();
          }}
          className={cn(
            "h-[54px] w-full min-w-0 rounded-[4px] border-[1.5px] border-[#e2d6c2] bg-[linear-gradient(180deg,#fffdf6,#f8f1e3)] text-center font-typewriter text-[26px] font-bold text-[#2b2825] shadow-[0_3px_0_#e2d6c2] outline-none transition-[border-color,translate,box-shadow] focus:-translate-y-0.5 focus:border-[#d16a42] focus:shadow-[0_5px_0_#e9b49c] disabled:opacity-60 sm:h-[60px] sm:text-[30px]",
            digit && "auth-otp-filled border-[#8fb3d9]",
            invalid && "border-[#e05a47]"
          )}
        />
      ))}
    </div>
  );
}
