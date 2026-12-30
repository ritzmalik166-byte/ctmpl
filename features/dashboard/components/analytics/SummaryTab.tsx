"use client";

import type { SummaryResponse } from "@/lib/visits/types";
import { cn } from "@/lib/utils/cn";
import { duration } from "../../lib/analytics";
import { Card, IconTile, type IconName, type TileTone } from "../ui";
import { Columns } from "./Columns";
import { PagePath, RankCard } from "./bits";

/** A headline number and how it moved against the same length of time before. */
export function Stat({ label, value, now, before, icon, tone, big, spark }: { label: string; value: string; now: number; before: number; icon: IconName; tone: TileTone; big?: boolean; spark?: number[] }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  return (
    <Card className="p-4 sm:p-5">
      <p className="flex items-center justify-between gap-2 text-[13px] font-medium text-(--d-ink-2)">
        {label}
        <IconTile name={icon} tone={tone} size="sm" />
      </p>
      <p className={cn("mt-1.5 leading-none font-semibold tracking-[-0.02em] text-(--d-ink)", big ? "text-[34px]" : "text-[26px]")}>{value}</p>
      <p className="mt-2.5 text-[12.5px] text-(--d-ink-3)">
        {change === null ? "Nothing in the period before" : (
          <>
            <span className={cn("font-semibold", change > 0 ? "text-[#067647] dark:text-[#47cd89]" : change < 0 ? "text-[#b42318] dark:text-[#f97066]" : "text-(--d-ink-2)")}>
              {change > 0 ? "↑" : change < 0 ? "↓" : ""} {Math.abs(change)}%
            </span>{" "}
            vs previous
          </>
        )}
      </p>
      {spark && <Sparkline values={spark} />}
    </Card>
  );
}

/** The shape of the days behind a number; the numbers themselves are in the charts. */
function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const line = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${27 - (v / max) * 24}`).join(" ");
  return (
    <svg aria-hidden="true" viewBox="0 0 100 28" preserveAspectRatio="none" className="mt-3 h-7 w-full overflow-visible text-(--d-ink-3)">
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const PER = { hour: "hour", day: "day", month: "month" };

export function SummaryTab({ data }: { data: SummaryResponse }) {
  const { totals: t, previous: p } = data;
  const n = (value: number) => value.toLocaleString("en-IN");
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat big label="Call clicks" value={n(t.calls)} now={t.calls} before={p.calls} icon="phone" tone="blue" />
        <Stat big label="WhatsApp clicks" value={n(t.whatsapps)} now={t.whatsapps} before={p.whatsapps} icon="message" tone="green" />
        <Stat big label="People who clicked" value={n(t.contacters)} now={t.contacters} before={p.contacters} icon="userCheck" tone="gold" />
        <Stat big label="Forms sent" value={n(t.forms)} now={t.forms} before={p.forms} icon="inbox" tone="accent" />
        <Stat label="Visitors" value={n(t.visitors)} now={t.visitors} before={p.visitors} icon="users" tone="violet" />
        <Stat label="Visits" value={n(t.visits)} now={t.visits} before={p.visits} icon="globe" tone="blue" />
        <Stat label="Pages opened" value={n(t.pages)} now={t.pages} before={p.pages} icon="fileText" tone="gold" />
        <Stat label="Average time on website" value={duration(t.avgVisitMs)} now={t.avgVisitMs} before={p.avgVisitMs} icon="clock" tone="green" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Columns
          title="Call and WhatsApp clicks"
          note={`Per ${PER[data.by]}`}
          points={data.trend}
          series={[
            { key: "calls", label: "Calls", color: "var(--d-call)" },
            { key: "whatsapps", label: "WhatsApp", color: "var(--d-whatsapp)" },
          ]}
        />
        <Columns area title="Visits" note={`Per ${PER[data.by]}`} points={data.trend} series={[{ key: "visits", label: "Visits", color: "var(--d-visits)" }]} />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-(--d-line) px-5 py-4">
          <h2 className="text-[15px] font-semibold text-(--d-ink)">Pages</h2>
          <p className="mt-0.5 text-[13px] text-(--d-ink-3)">How long people stay on each page, and which pages bring calls</p>
        </div>
        {data.pages.length === 0 ? (
          <p className="px-5 py-10 text-center text-[14px] text-(--d-ink-3)">No pages were opened in these dates.</p>
        ) : (
          <div className="max-h-[460px] overflow-auto">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead className="sticky top-0 bg-(color:--d-paper-2) text-[12px] text-(--d-ink-3)">
                <tr>
                  {["Page", "Opened", "Visitors", "Average time", "Scrolled", "Calls", "WhatsApp"].map((h, i) => (
                    <th key={h} className={cn("px-3 py-2.5 font-medium first:pl-5 last:pr-5", i > 0 && "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-(--d-rule) text-(--d-ink) tabular-nums">
                {data.pages.map((row) => (
                  <tr key={row.path} className="hover:bg-(color:--d-hover)">
                    <td className="max-w-[320px] py-2.5 pr-3 pl-5 font-medium">
                      <PagePath path={row.path} />
                    </td>
                    <td className="px-3 text-right">{n(row.views)}</td>
                    <td className="px-3 text-right">{n(row.visitors)}</td>
                    <td className="px-3 text-right">{duration(row.avgMs)}</td>
                    <td className="px-3 text-right">{row.depth}%</td>
                    <td className={cn("px-3 text-right", !row.calls && "text-(--d-ink-3)")}>{row.calls}</td>
                    <td className={cn("py-2.5 pr-5 pl-3 text-right", !row.whatsapps && "text-(--d-ink-3)")}>{row.whatsapps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-6">
        <RankCard
          className="xl:col-span-2"
          title="Buttons that get clicked"
          note="Call and WhatsApp, by page and section"
          empty="No call or WhatsApp clicks in these dates."
          rows={data.places.map((x) => ({ key: x.path + x.where, name: <PagePathWhere path={x.path} where={x.where} />, value: x.calls + x.whatsapps }))}
        />
        <RankCard className="xl:col-span-2" title="Numbers clicked" empty="No call or WhatsApp clicks in these dates." rows={data.numbers.map((x) => ({ key: x.kind + x.target, name: `${x.kind === "call" ? "Call" : "WhatsApp"} ${x.target}`, value: x.count }))} />
        <RankCard className="xl:col-span-2" title="Where visits come from" empty="No visits in these dates." rows={data.sources.map((x) => ({ key: x.name, name: x.name, value: x.count }))} />
        <RankCard className="xl:col-span-3" title="Devices" empty="No visits in these dates." rows={data.devices.map((x) => ({ key: x.name, name: x.name[0].toUpperCase() + x.name.slice(1), value: x.count }))} />
        <RankCard className="md:col-span-2 xl:col-span-3" title="Locations" note="Approximate, from the device's time zone" empty="No visits in these dates." rows={data.locations.map((x) => ({ key: x.name, name: x.name, value: x.count }))} />
      </div>
    </div>
  );
}

function PagePathWhere({ path, where }: { path: string; where: string }) {
  return (
    <span className="flex min-w-0 gap-1.5">
      <PagePath path={path} />
      {where && <span className="truncate text-(--d-ink-3)">{where}</span>}
    </span>
  );
}

