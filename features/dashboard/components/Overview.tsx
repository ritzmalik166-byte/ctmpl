"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { announceUsersChanged, USERS_CHANGED_EVENT } from "../lib/preferences";
import { fetchUsers, setUserActive, type DashboardUser, type UsersResponse } from "../lib/usersApi";
import type { SummaryResponse } from "@/lib/visits/types";
import { dashboardNav, DASHBOARD_HOME } from "../constants/navigation";
import { quoteFor } from "../constants/quotes";
import { addDays, duration, todayInIndia, useReport } from "../lib/analytics";
import { Columns } from "./analytics/Columns";
import { Stat } from "./analytics/SummaryTab";
import { LoadError, RankCard } from "./analytics/bits";
import { useDashboardUser } from "./DashboardContext";
import { PaperDesk } from "./PaperDesk";
import { Avatar, Badge, Button, Card, Icon, IconTile, Notice, Spinner, buttonClasses } from "./ui";

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const longDate = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

/** Ring chart: active vs pending share of all accounts. */
function AccessDonut({ counts }: { counts: UsersResponse["counts"] | undefined }) {
  const total = counts?.all ?? 0;
  const active = counts?.active ?? 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  const activeLen = total ? (active / total) * c : 0;
  const pct = total ? Math.round((active / total) * 100) : 0;

  const legend = [
    { label: "All accounts", value: counts?.all, color: "bg-(color:--d-ink-3)" },
    { label: "Active", value: counts?.active, color: "bg-[#17b26a]" },
    { label: "Pending", value: counts?.pending, color: "bg-[#f04438]" },
    { label: "Admins", value: counts?.admins, color: "bg-[#2e90fa]" },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-[15px] font-semibold text-(--d-ink)">Access breakdown</h2>
      <p className="mt-0.5 text-[13px] text-(--d-ink-3)">Share of accounts with dashboard access</p>
      <div className="mt-6 flex items-center gap-6">
        <div className="relative size-36 shrink-0">
          <svg viewBox="0 0 128 128" className="size-full -rotate-90">
            <circle cx="64" cy="64" r={r} fill="none" strokeWidth="12" stroke="var(--d-chip)" />
            {total > 0 && (
              <>
                <circle cx="64" cy="64" r={r} fill="none" stroke="#f04438" strokeWidth="12" opacity="0.85" />
                <circle cx="64" cy="64" r={r} fill="none" stroke="#17b26a" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${activeLen} ${c}`} className="transition-[stroke-dasharray] duration-700" />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[26px] leading-none font-semibold tracking-[-0.02em] text-(--d-ink) tabular-nums">{counts ? `${pct}%` : "—"}</span>
            <span className="mt-1 text-[12px] text-(--d-ink-3)">active</span>
          </div>
        </div>
        <ul className="flex-1 divide-y divide-(--d-rule)">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="flex items-center gap-2 text-[13.5px] text-(--d-ink-2)">
                <span className={`size-2 rounded-full ${item.color}`} /> {item.label}
              </span>
              <span className="text-[15px] font-semibold text-(--d-ink) tabular-nums">{item.value ?? "—"}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/** The last 7 days of the website: the four numbers that matter, the clicks chart and the sources. */
function WebsiteWeek({ today }: { today: string }) {
  const { data, error, loading, reload } = useReport<SummaryResponse>(today ? `/api/admin/analytics?from=${addDays(today, -6)}&to=${today}` : null);
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-(--d-ink)">
          Your website <span className="font-normal text-(--d-ink-3)">in the last 7 days</span>
        </h2>
        <Link href={`${DASHBOARD_HOME}/analytics`} className="flex items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap text-(--d-accent)">
          Full analytics <Icon name="arrowRight" className="size-3.5" />
        </Link>
      </div>
      {error && !loading ? (
        <Card>
          <LoadError message={error.message} onRetry={reload} />
        </Card>
      ) : !data ? (
        <Card className="flex h-[420px] items-center justify-center text-(--d-ink-3)">
          <Spinner />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Stat big label="Call clicks" value={String(data.totals.calls)} now={data.totals.calls} before={data.previous.calls} icon="phone" tone="blue" spark={data.trend.map((p) => p.calls)} />
            <Stat big label="WhatsApp clicks" value={String(data.totals.whatsapps)} now={data.totals.whatsapps} before={data.previous.whatsapps} icon="message" tone="green" spark={data.trend.map((p) => p.whatsapps)} />
            <Stat big label="Visits" value={data.totals.visits.toLocaleString("en-IN")} now={data.totals.visits} before={data.previous.visits} icon="globe" tone="accent" spark={data.trend.map((p) => p.visits)} />
            <Stat big label="Average time" value={duration(data.totals.avgVisitMs)} now={data.totals.avgVisitMs} before={data.previous.avgVisitMs} icon="clock" tone="gold" />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <Columns
              title="Call and WhatsApp clicks"
              note="Per day"
              points={data.trend}
              series={[
                { key: "calls", label: "Calls", color: "var(--d-call)" },
                { key: "whatsapps", label: "WhatsApp", color: "var(--d-whatsapp)" },
              ]}
            />
            <RankCard title="Where visits come from" empty="No visits yet this week." rows={data.sources.slice(0, 5).map((x) => ({ key: x.name, name: x.name, value: x.count }))} />
          </div>
        </div>
      )}
    </section>
  );
}

/** Overview: the paper desk with the greeting and the quote of the day, quick navigation, the website's week and the approval queue. */
export function Overview() {
  const user = useDashboardUser();
  const isAdmin = user.role === "admin";
  const [hello, setHello] = useState("Welcome back");
  const [today, setToday] = useState("");
  const [day, setDay] = useState("");
  const [data, setData] = useState<{ counts: UsersResponse["counts"]; pending: DashboardUser[] } | null>(null);
  const [approving, setApproving] = useState<string | null>(null);

  const load = useCallback(() => {
    fetchUsers({ status: "pending", q: "", page: 1, limit: 5 }).then((r) => {
      if (r.ok) setData({ counts: r.counts, pending: r.users });
    });
  }, []);

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- local time is only known in the browser
    setHello(greeting(now.getHours()));
    setToday(longDate.format(now));
    setDay(todayInIndia());
    if (!isAdmin) return;
    load();
    window.addEventListener(USERS_CHANGED_EVENT, load);
    return () => window.removeEventListener(USERS_CHANGED_EVENT, load);
  }, [isAdmin, load]);

  const approve = async (u: DashboardUser) => {
    setApproving(u.id);
    const r = await setUserActive(u.id, true);
    setApproving(null);
    if (r.ok) announceUsersChanged();
  };

  const counts = data?.counts;
  const links = dashboardNav.filter((l) => l.href !== DASHBOARD_HOME && (!l.adminOnly || isAdmin));

  return (
    <div className="space-y-6 animate-[rise-in_0.4s_ease-out] lg:space-y-8">
      {/* welcome */}
      <section className="relative overflow-hidden rounded-3xl border border-(--d-line) bg-linear-to-br from-(--d-hero-a) to-(--d-hero-b) px-5 pt-6 pb-6 shadow-[0_16px_40px_-24px_rgba(90,60,30,0.35)] sm:px-8 sm:pt-8">
        <div className="relative grid items-center gap-x-6 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(260px,400px)]">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-(--d-ink-2)">{today || "Today"}</p>
            <h1 className="mt-1.5 text-[27px] leading-[1.15] font-semibold tracking-[-0.025em] text-(--d-ink) sm:text-[34px]">
              {hello}, {user.name.split(" ")[0]}
            </h1>
            {/* the day's note, on a slip of paper */}
            <figure className="relative mt-5 max-w-[460px] -rotate-[0.6deg] rounded-md bg-white px-5 py-4 shadow-[0_8px_18px_-8px_rgba(90,60,30,0.35)] dark:bg-[#212126]">
              <span aria-hidden="true" className="absolute -top-2.5 left-7 h-5 w-16 -rotate-3 bg-[#ffd98a]/80 dark:bg-[#8a6a2a]/80" />
              <figcaption className="text-[12.5px] font-medium text-(--d-accent)">Today&apos;s thought</figcaption>
              <blockquote className="mt-1 min-h-12 text-[16px] leading-6 font-medium text-(--d-ink) sm:text-[17px]">{day && quoteFor(day)}</blockquote>
            </figure>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/admin-dashboard/blogs/new" className={buttonClasses("primary", "md")}>
                <Icon name="plus" className="size-4" />
                New blog
              </Link>
              {isAdmin && (
                <Link href="/admin-dashboard/users" className={buttonClasses("secondary", "md")}>
                  {counts?.pending ? `Review ${counts.pending} ${counts.pending === 1 ? "sign-up" : "sign-ups"}` : "Manage users"}
                </Link>
              )}
            </div>
          </div>
          {/* one copy only: its SVG filters are found by id */}
          <PaperDesk className="w-full max-w-[270px] justify-self-center max-md:-mb-3 md:max-w-none" />
        </div>
      </section>

      {/* quick navigation: app icons on phones, cards on larger screens */}
      <nav aria-label="Quick navigation" className={`grid grid-cols-3 gap-x-2 gap-y-5 sm:gap-4 ${isAdmin ? "md:grid-cols-5" : "sm:max-w-[240px]"}`}>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="group flex flex-col items-center gap-2 text-center transition sm:items-start sm:rounded-2xl sm:border sm:border-(--d-line) sm:bg-(color:--d-paper) sm:p-4 sm:text-left sm:shadow-[0_1px_2px_rgba(90,60,30,0.05)] sm:hover:-translate-y-0.5 sm:hover:shadow-[0_12px_24px_-12px_rgba(90,60,30,0.28)]"
          >
            <IconTile name={l.icon} tone={l.tone} size="lg" className="sm:size-11 sm:rounded-xl" />
            <span className="min-w-0">
              <span className="block text-[12.5px] leading-tight font-medium text-(--d-ink) sm:text-[14px] sm:font-semibold">
                <span className="sm:hidden">{l.short}</span>
                <span className="max-sm:hidden">{l.label}</span>
              </span>
              <span className="mt-0.5 text-[12.5px] leading-snug text-(--d-ink-3) max-sm:hidden">{l.text}</span>
            </span>
          </Link>
        ))}
      </nav>

      {isAdmin && (
        <>
          <WebsiteWeek today={day} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
            <AccessDonut counts={counts} />

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-(--d-line) px-5 py-4">
                <div>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold text-(--d-ink)">
                    Approval queue
                    {!!counts?.pending && <Badge tone="amber">{counts.pending} waiting</Badge>}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-(--d-ink-3)">Newest sign-ups that need access</p>
                </div>
                <Link href="/admin-dashboard/users" className={buttonClasses("secondary", "sm")}>
                  View all <Icon name="arrowRight" className="size-3.5" />
                </Link>
              </div>
              {!data && (
                <div className="flex justify-center py-12 text-(--d-ink-3)">
                  <Spinner />
                </div>
              )}
              {data && data.pending.length === 0 && <Notice icon="check" title="All clear" text="Nobody is waiting for approval right now." />}
              <ul className="divide-y divide-(--d-rule)">
                {data?.pending.map((u) => (
                  <li key={u.id} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-(color:--d-hover)">
                    <Avatar name={u.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-(--d-ink)">{u.name}</p>
                      <p className="truncate text-[13px] text-(--d-ink-3)">{u.email}</p>
                    </div>
                    <Button size="sm" variant="secondary" disabled={approving === u.id} onClick={() => void approve(u)} className="min-w-[88px]">
                      {approving === u.id ? <Spinner /> : (
                        <>
                          <Icon name="check" className="size-3.5 text-[#17b26a]" /> Approve
                        </>
                      )}
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
