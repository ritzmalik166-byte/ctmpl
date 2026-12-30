"use client";

import { cn } from "@/lib/utils/cn";
import { addDays, daysIn, monthRange, recentMonths, type Range, type RangeMode } from "../../lib/analytics";
import { Button, Icon, inputClass } from "../ui";

export type Picked = Range & { mode: RangeMode };

const MODES: { key: RangeMode; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "month", label: "Month" },
  { key: "custom", label: "Custom" },
];

const field = cn(inputClass, "h-9 w-auto! dark:scheme-dark");

/** The date filter: one day, the last 7 / 30 days, a month, or any two dates. */
export function RangePicker({ value, today, onChange }: { value: Picked; today: string; onChange: (next: Picked) => void }) {
  const { mode, from, to } = value;
  const oldest = addDays(today, -399);
  const pick = (next: RangeMode) => {
    if (next === "day") onChange({ mode: next, from: today, to: today });
    else if (next === "7d") onChange({ mode: next, from: addDays(today, -6), to: today });
    else if (next === "30d") onChange({ mode: next, from: addDays(today, -29), to: today });
    else if (next === "month") onChange({ mode: next, ...monthRange(today.slice(0, 7), today) });
    else onChange({ mode: next, from, to });
  };
  const setDay = (day: string) => day >= oldest && day <= today && onChange({ mode, from: day, to: day });

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div role="radiogroup" aria-label="Dates" className="flex max-w-full overflow-x-auto rounded-lg border border-(--d-line) bg-(color:--d-paper) p-0.5 [scrollbar-width:none]">
        {MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            role="radio"
            aria-checked={mode === m.key}
            onClick={() => pick(m.key)}
            className={cn("h-8 shrink-0 cursor-pointer rounded-md px-3 text-[13px] font-medium transition-colors", mode === m.key ? "bg-(color:--d-ink) text-(--d-paper)" : "text-(--d-ink-2) hover:text-(--d-ink)")}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === "day" && (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" aria-label="Previous day" disabled={from <= oldest} onClick={() => setDay(addDays(from, -1))}>
            <Icon name="chevronLeft" className="size-4" />
          </Button>
          <input type="date" aria-label="Day" value={from} min={oldest} max={today} onChange={(e) => setDay(e.target.value)} className={field} />
          <Button variant="ghost" size="sm" aria-label="Next day" disabled={from >= today} onClick={() => setDay(addDays(from, 1))}>
            <Icon name="chevronRight" className="size-4" />
          </Button>
        </div>
      )}
      {mode === "month" && (
        <select aria-label="Month" value={from.slice(0, 7)} onChange={(e) => onChange({ mode, ...monthRange(e.target.value, today) })} className={cn(field, "cursor-pointer")}>
          {recentMonths(today).map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      )}
      {mode === "custom" && (
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-(--d-ink-3)">
          <input type="date" aria-label="From" value={from} min={oldest} max={to} onChange={(e) => e.target.value && e.target.value <= to && e.target.value >= oldest && onChange({ mode, from: e.target.value, to })} className={field} />
          to
          <input type="date" aria-label="To" value={to} min={from} max={today} onChange={(e) => e.target.value && e.target.value >= from && e.target.value <= today && onChange({ mode, from, to: e.target.value })} className={field} />
          <span className="tabular-nums">{daysIn(value)} days</span>
        </div>
      )}
    </div>
  );
}
