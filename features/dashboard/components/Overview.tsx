"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { announceUsersChanged, USERS_CHANGED_EVENT } from "../lib/preferences";
import { fetchUsers, setUserActive, type DashboardUser, type UsersResponse } from "../lib/usersApi";
import { useDashboardUser } from "./DashboardContext";
import { Avatar, Badge, Button, Card, Icon, Notice, Spinner, StatCard, buttonClasses } from "./ui";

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

const quickLinks = [
  { href: "/admin-dashboard/blogs/new", label: "Write a blog", text: "Draft and publish a new story", icon: "pen" as const, adminOnly: false },
  { href: "/admin-dashboard/blogs", label: "Manage blogs", text: "Edit, hide or feature posts", icon: "fileText" as const, adminOnly: false },
  { href: "/admin-dashboard/enquiries", label: "Contact enquiries", text: "Leads from the website forms", icon: "inbox" as const, adminOnly: true },
  { href: "/admin-dashboard/applications", label: "Career applications", text: "CVs sent through Careers", icon: "briefcase" as const, adminOnly: true },
];

/** Overview: greeting, the account KPIs and the approval queue. */
export function Overview() {
  const user = useDashboardUser();
  const isAdmin = user.role === "admin";
  const [hello, setHello] = useState("Welcome back");
  const [today, setToday] = useState("");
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
  const links = quickLinks.filter((l) => !l.adminOnly || isAdmin);

  return (
    <div className="space-y-6 animate-[rise-in_0.4s_ease-out] lg:space-y-8">
      {/* welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0f0f12] px-6 py-7 text-white shadow-[0_12px_32px_-12px_rgba(16,24,40,0.35)] ring-1 ring-black/5 sm:px-8 sm:py-9 dark:ring-white/[0.07]">
        <span aria-hidden="true" className="absolute -top-32 -right-20 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(236,115,70,0.35),transparent_65%)]" />
        <span aria-hidden="true" className="absolute -bottom-40 left-1/3 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(46,144,250,0.14),transparent_65%)]" />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[36px_36px] [mask-image:linear-gradient(90deg,transparent,black_60%)]"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[560px]">
            <p className="flex items-center gap-2 text-[13px] font-medium text-[#a5a5b0]">
              <Icon name="sparkles" className="size-4 text-[#ec7346]" />
              {today || "Today"}
            </p>
            <h1 className="mt-3 text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] sm:text-[34px]">
              {hello}, {user.name.split(" ")[0]}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#b4b4be]">
              {isAdmin
                ? counts?.pending
                  ? `${counts.pending} new ${counts.pending === 1 ? "sign-up is" : "sign-ups are"} waiting for your approval.`
                  : "You're all caught up. No sign-ups are waiting for approval."
                : "Here's your workspace. Jump back into the blog from the shortcuts below."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {isAdmin && (
                <Link href="/admin-dashboard/users" className={buttonClasses("primary", "md")}>
                  {counts?.pending ? "Review requests" : "Manage users"}
                  <Icon name="arrowRight" className="size-4" />
                </Link>
              )}
              <Link
                href="/admin-dashboard/blogs/new"
                className="inline-flex h-9.5 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-4 text-[14px] font-semibold text-white transition hover:bg-white/[0.12]"
              >
                <Icon name="plus" className="size-4" />
                New blog
              </Link>
            </div>
          </div>

          {isAdmin && data && data.pending.length > 0 && (
            <div className="w-fit rounded-xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
              <p className="text-[12.5px] font-medium text-[#a5a5b0]">Waiting for approval</p>
              <div className="mt-3 flex -space-x-2">
                {data.pending.slice(0, 4).map((u) => (
                  <Avatar key={u.id} name={u.name} className="ring-2 ring-[#0f0f12]" />
                ))}
                {data.counts.pending > 4 && (
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#ec7346] text-[13px] font-semibold text-white ring-2 ring-[#0f0f12]">+{data.counts.pending - 4}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {isAdmin && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard label="Total accounts" value={counts?.all} icon="users" tone="yellow" hint="All sign-ups" total={counts?.all} />
            <StatCard label="Active" value={counts?.active} total={counts?.all} icon="userCheck" tone="green" />
            <StatCard label="Pending approval" value={counts?.pending} total={counts?.all} icon="clock" tone="pink" />
            <StatCard label="Admins" value={counts?.admins} total={counts?.all} icon="shield" tone="blue" />
          </div>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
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

      <section>
        <h2 className="mb-3 text-[15px] font-semibold text-(--d-ink)">Shortcuts</h2>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group flex items-center gap-3.5 rounded-xl border border-(--d-line) bg-(color:--d-paper) p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:border-(--d-line-strong) hover:shadow-[0_4px_12px_-2px_rgba(16,24,40,0.08)]"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-(--d-line) bg-(color:--d-paper-2) text-(--d-ink-2) transition-colors group-hover:text-(--d-accent)">
                <Icon name={l.icon} className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-(--d-ink)">{l.label}</span>
                <span className="block text-[12.5px] leading-snug text-(--d-ink-3)">{l.text}</span>
              </span>
              <Icon name="arrowRight" className="size-4 text-(--d-ink-3) transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
