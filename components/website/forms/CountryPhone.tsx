"use client";

import { COUNTRIES, getCountry } from "@/lib/enquiry/rules";
import { cn } from "@/lib/utils/cn";

/**
 * A phone number with its country: a small picker (flag and +code, from the
 * five countries we take enquiries from) beside the number. The picker sends
 * `country` (IN, AE…), the box `phone`. Styled by the form it sits in.
 */
export function CountryPhone({
  id,
  country,
  onCountry,
  phone,
  onPhone,
  invalid,
  describedBy,
  disabled,
  wrapClassName,
  selectClassName,
  inputClassName,
}: {
  id: string;
  country: string;
  onCountry: (code: string) => void;
  phone: string;
  onPhone: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  wrapClassName?: string;
  selectClassName?: string;
  inputClassName?: string;
}) {
  const current = getCountry(country) ?? COUNTRIES[0];
  return (
    <div className={cn("flex items-end gap-2", wrapClassName)}>
      {/* shows the flag and +code; the real (invisible) select over it opens the full list */}
      <label className={cn("relative flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap focus-within:outline-none", selectClassName, disabled && "cursor-default opacity-60")}>
        <span aria-hidden="true">
          {current.flag} +{current.dial}
        </span>
        <span aria-hidden="true" className="text-[0.6em] opacity-60">
          ▼
        </span>
        <select
          name="country"
          value={current.code}
          disabled={disabled}
          onChange={(e) => onCountry(e.target.value)}
          aria-label={`Country: ${current.name} (+${current.dial})`}
          className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {`${c.flag} ${c.name} (+${c.dial})`}
            </option>
          ))}
        </select>
      </label>
      <input
        id={id}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        maxLength={18}
        value={phone}
        disabled={disabled}
        onChange={(e) => onPhone(e.target.value.replace(/[^\d\s()+-]/g, ""))}
        placeholder={current.example}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn("min-w-0 flex-1", inputClassName)}
      />
    </div>
  );
}
