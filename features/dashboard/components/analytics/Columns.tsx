"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Card } from "../ui";

type Series<K extends string> = { key: K; label: string; color: string };
type Point<K extends string> = { key: string; label: string } & Record<K, number>;

/** A round top for the scale that splits into whole numbers: 4, 10, 20, 40, 100… */
function niceTop(max: number) {
  if (max <= 4) return 4;
  const unit = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 6, 8, 10].map((n) => n * unit).find((n) => n >= max && n % 2 === 0) ?? 10 * unit;
}

/** Columns (or, with `area`, a line with a soft wash) over time, one per hour / day / month (two series stack). Hover, focus or tap a column for its numbers; "Table" lists them. */
export function Columns<K extends string>({ title, note, points, series, area }: { area?: boolean; title: string; note: string; points: Point<K>[]; series: Series<K>[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const totalOf = (p: Point<K>) => series.reduce((sum, s) => sum + p[s.key], 0);
  const top = niceTop(Math.max(0, ...points.map(totalOf)));
  const every = Math.max(1, Math.ceil(points.length / 8));
  const on = active !== null ? points[active] : undefined;
  const line = area ? points.map((p, i) => `${((i + 0.5) / points.length) * 100},${100 - (totalOf(p) / top) * 100}`) : [];
  const at = active !== null ? ((active + 0.5) / points.length) * 100 : 0;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-(--d-ink)">{title}</h2>
          <p className="mt-0.5 text-[13px] text-(--d-ink-3)">{note}</p>
        </div>
        <button type="button" aria-pressed={table} onClick={() => setTable(!table)} className="cursor-pointer text-[13px] font-medium text-(--d-ink-2) underline-offset-4 hover:underline">
          {table ? "Chart" : "Table"}
        </button>
      </div>
      {series.length > 1 && (
        <ul className="mt-3 flex gap-4 text-[12.5px] text-(--d-ink-2)">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: s.color }} /> {s.label}
            </li>
          ))}
        </ul>
      )}

      {table ? (
        <div className="mt-4 max-h-[236px] overflow-y-auto">
          <table className="w-full text-left text-[13px] tabular-nums">
            <thead className="sticky top-0 bg-(color:--d-paper) text-(--d-ink-3)">
              <tr>
                <th className="py-1.5 font-medium">Time</th>
                {series.map((s) => (
                  <th key={s.key} className="py-1.5 text-right font-medium">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--d-rule) text-(--d-ink)">
              {points.map((p) => (
                <tr key={p.key}>
                  <td className="py-1.5">{p.label}</td>
                  {series.map((s) => (
                    <td key={s.key} className="py-1.5 text-right">
                      {p[s.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 pl-8">
          <div className="relative h-[200px]" onPointerLeave={() => setActive(null)}>
            {[1, 0.5, 0].map((f) => (
              <div key={f} className="absolute inset-x-0 border-t border-(--d-line)" style={{ bottom: `${f * 100}%` }}>
                <span className="absolute -top-2 right-full mr-2 text-[11px] leading-4 text-(--d-ink-3) tabular-nums">{(top * f).toLocaleString("en-IN")}</span>
              </div>
            ))}
            {area && (
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" style={{ color: series[0].color }}>
                <polygon points={`${50 / points.length},100 ${line.join(" ")} ${100 - 50 / points.length},100`} fill="currentColor" opacity="0.1" />
                <polyline points={line.join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            {area && on && <span className="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-(--d-paper)" style={{ left: `${at}%`, bottom: `${(totalOf(on) / top) * 100}%`, background: series[0].color }} />}
            <div className="absolute inset-0 flex">
              {points.map((p, i) => {
                const shown = area ? [] : series.filter((s) => p[s.key] > 0);
                return (
                  <button
                    key={p.key}
                    type="button"
                    aria-label={`${p.label}: ${series.map((s) => `${p[s.key]} ${s.label}`).join(", ")}`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className={cn("flex h-full min-w-0 flex-1 flex-col-reverse items-center gap-[2px] px-px outline-none", active === i && "bg-(color:--d-hover)")}
                  >
                    {shown.map((s, n) => (
                      <span key={s.key} className={cn("w-full max-w-6", n === shown.length - 1 && "rounded-t-[4px]")} style={{ height: `${(p[s.key] / top) * 100}%`, background: s.color }} />
                    ))}
                  </button>
                );
              })}
            </div>
            {on && (
              <div
                className="pointer-events-none absolute top-0 z-10 rounded-lg border border-(--d-line) bg-(color:--d-paper) px-3 py-2 text-[12.5px] whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(16,24,40,0.2)]"
                style={at > 50 ? { right: `calc(${100 - at}% + 14px)` } : { left: `calc(${at}% + 14px)` }}
              >
                <p className="font-medium text-(--d-ink-3)">{on.label}</p>
                {series.map((s) => (
                  <p key={s.key} className="mt-1 flex items-center gap-1.5 text-(--d-ink-2)">
                    <span className="size-2 rounded-[2px]" style={{ background: s.color }} /> {s.label}
                    <strong className="ml-auto pl-3 font-semibold text-(--d-ink) tabular-nums">{on[s.key]}</strong>
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className="mt-2 flex text-[11px] text-(--d-ink-3)">
            {points.map((p, i) => (
              <span key={p.key} className="relative h-4 min-w-0 flex-1">
                {i % every === 0 && <span className={cn("absolute left-1/2 -translate-x-1/2 whitespace-nowrap", i % (every * 2) !== 0 && "max-sm:hidden")}>{p.label}</span>}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
