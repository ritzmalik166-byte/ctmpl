"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import officeBackground from "@/public/images/website/home/hero/office-background-empty.png";
import { announceUsersChanged, USERS_CHANGED_EVENT } from "../lib/preferences";
import { fetchUsers, setUserActive, type DashboardUser, type UsersResponse } from "../lib/usersApi";
import { useDashboardUser } from "./DashboardContext";
import { Avatar, Badge, Button, Card, Icon, Spinner, StatCard, Tape } from "./ui";

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const longDate = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

/** Ring chart in whiteboard-marker colours: active vs pending. */
function AccessDonut({ counts }: { counts: UsersResponse["counts"] | undefined }) {
  const total = counts?.all ?? 0;
  const active = counts?.active ?? 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  const activeLen = total ? (active / total) * c : 0;
  const pct = total ? Math.round((active / total) * 100) : 0;

  const legend = [
    { label: "Active", value: counts?.active, color: "bg-[#3e805f]" },
    { label: "Pending", value: counts?.pending, color: "bg-[#e05a47]" },
    { label: "Admins", value: counts?.admins, color: "bg-[#c8a252]" },
  ];

  return (
    <Card ledger className="p-6 pl-11">
      <p className="font-typewriter text-[11px] font-bold tracking-[2px] text-(--d-ink-2) uppercase">Access breakdown</p>
      <h2 className="mt-1 font-instrument text-[24px] leading-tight font-bold text-(--d-ink)">Who&apos;s in the building</h2>
      <div className="mt-5 flex items-center gap-6">
        <div className="relative size-36 shrink-0">
          <svg viewBox="0 0 128 128" className="size-full -rotate-90">
            <circle cx="64" cy="64" r={r} fill="none" strokeWidth="14" stroke="var(--d-line)" />
            {total > 0 && (
              <>
                <circle cx="64" cy="64" r={r} fill="none" stroke="#e05a47" strokeWidth="14" />
                <circle cx="64" cy="64" r={r} fill="none" stroke="#3e805f" strokeWidth="14" strokeDasharray={`${activeLen} ${c}`} className="transition-[stroke-dasharray] duration-700" />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-instrument text-[30px] leading-none font-bold text-(--d-ink)">{counts ? `${pct}%` : "—"}</span>
            <span className="font-caveat text-[17px] font-bold text-(--d-ink-2)">active</span>
          </div>
        </div>
        <ul className="flex-1 space-y-3">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3 border-b border-(--d-rule) pb-2 last:border-b-0">
              <span className="flex items-center gap-2 text-sm text-(--d-ink-2)">
                <span className={`size-2.5 rounded-full ${item.color}`} /> {item.label}
              </span>
              <span className="font-instrument text-[20px] font-bold text-(--d-ink)">{item.value ?? "—"}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/** The ground floor: a welcome in the office, the stats as sticky notes, and the approval queue. */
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

  return (
    <div className="space-y-8">
      {/* welcome: a note pinned up in the office (the hero's room; lights off in dark mode) */}
      <section className="relative overflow-hidden rounded-[4px] shadow-[0_18px_36px_-18px_var(--d-shadow)] animate-[rise-in_0.5s_ease-out]">
        <Image src={officeBackground} alt="" fill priority sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-[80%_100%] transition-[filter] duration-500 dark:brightness-[0.42] dark:saturate-[0.6]" />
        {/* the lamps glow at night */}
        <span aria-hidden="true" className="absolute top-0 right-[24%] hidden size-56 rounded-full bg-[radial-gradient(circle,rgba(255,214,140,0.45),transparent_65%)] dark:block" />
        <span aria-hidden="true" className="absolute top-0 right-[6%] hidden size-48 rounded-full bg-[radial-gradient(circle,rgba(255,214,140,0.35),transparent_65%)] dark:block" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(252,239,230,0.85)_0%,rgba(252,239,230,0.35)_55%,transparent_80%)] dark:bg-[linear-gradient(90deg,rgba(28,26,29,0.85)_0%,rgba(28,26,29,0.4)_55%,transparent_80%)]" />

        <div className="relative flex flex-col gap-6 p-5 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <Card ledger tape className="max-w-[520px] rotate-[-0.8deg] pt-7 pr-6 pb-6 pl-11">
            <p className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[2px] text-(--d-ink-2) uppercase">
              <Icon name="sparkles" className="size-3.5 text-(--d-accent)" />
              {today || "Today"}
            </p>
            <h1 className="mt-2 font-instrument text-[30px] leading-[1.08] font-bold tracking-[-0.5px] text-(--d-ink) sm:text-[38px]">
              {hello}, {user.name.split(" ")[0]}.
            </h1>
            <p className="mt-2 font-serif-roman text-[18px] leading-snug text-(--d-ink-2) sm:text-[19px]">
              {isAdmin
                ? counts?.pending
                  ? `${counts.pending} new ${counts.pending === 1 ? "person is" : "people are"} waiting at reception for your approval.`
                  : "The reception is quiet. Nobody is waiting for approval."
                : "Your desk is ready. New floors will open here as they're built."}
            </p>
            {isAdmin && (
              <Link
                href="/admin-dashboard/users"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(100deg,var(--d-accent)_50%,var(--d-accent-deep)_50.3%)] px-5 text-sm font-bold text-white shadow-[0_6px_12px_-4px_var(--d-shadow)] transition hover:-translate-y-0.5"
              >
                {counts?.pending ? "Review requests" : "Open the staff register"}
                <Icon name="plane" className="size-4" />
              </Link>
            )}
            <p className="mt-4 font-caveat text-[24px] leading-none font-bold text-[#3b3a6b] dark:text-[#a9b4e8]">— Team CTM</p>
          </Card>

          {/* who's waiting: a visitor pass of faces */}
          {isAdmin && data && data.pending.length > 0 && (
            <div className="relative w-fit rotate-[2deg] self-start bg-[#fbe9a6] px-4 pt-5 pb-4 text-[#4a3b17] shadow-[0_10px_16px_-8px_rgba(64,41,20,0.5)] lg:self-center dark:brightness-[0.92]">
              <Tape className="w-14" />
              <p className="font-caveat text-[20px] font-bold">Waiting at reception</p>
              <div className="mt-2 flex -space-x-2">
                {data.pending.slice(0, 4).map((u) => (
                  <Avatar key={u.id} name={u.name} />
                ))}
                {data.counts.pending > 4 && (
                  <span className="flex size-10 items-center justify-center rounded-md border-2 border-white bg-[#e05a47] font-instrument text-[15px] font-bold text-white">
                    +{data.counts.pending - 4}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {isAdmin && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
            <StatCard label="Everyone on the register" value={counts?.all} icon="users" tone="yellow" hint="All sign-ups" total={counts?.all} />
            <StatCard label="Active passes" value={counts?.active} total={counts?.all} icon="userCheck" tone="green" />
            <StatCard label="Waiting at reception" value={counts?.pending} total={counts?.all} icon="clock" tone="pink" />
            <StatCard label="Admins" value={counts?.admins} total={counts?.all} icon="shield" tone="blue" />
          </div>

          <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
            <AccessDonut counts={counts} />

            <Card ledger className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b-2 border-(--d-line) py-4 pr-5 pl-11">
                <div>
                  <p className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[2px] text-(--d-ink-2) uppercase">
                    Approval queue
                    {!!counts?.pending && <Badge tone="amber">{counts.pending} waiting</Badge>}
                  </p>
                  <h2 className="mt-1 font-instrument text-[22px] leading-tight font-bold text-(--d-ink)">Approve new sign-ups</h2>
                </div>
                <Link href="/admin-dashboard/users" className="inline-flex items-center gap-1 border-b-2 border-[#b84530] pb-0.5 text-sm font-medium text-(--d-ink) hover:text-[#b84530]">
                  View all <Icon name="arrowRight" className="size-4" />
                </Link>
              </div>
              {!data && (
                <div className="flex justify-center py-12 text-(--d-ink-3)">
                  <Spinner />
                </div>
              )}
              {data && data.pending.length === 0 && (
                <div className="px-5 py-12 pl-11 text-center">
                  <Badge tone="green" className="px-3 py-1.5 text-[14px]">
                    All clear
                  </Badge>
                  <p className="mt-3 font-caveat text-[22px] font-bold text-(--d-ink-2)">Nobody&apos;s waiting. Nice work.</p>
                </div>
              )}
              <ul>
                {data?.pending.map((u) => (
                  <li key={u.id} className="flex items-center gap-3 border-b border-(--d-rule) py-3 pr-5 pl-11 transition last:border-b-0 hover:bg-(color:--d-hover)">
                    <Avatar name={u.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-(--d-ink)">{u.name}</p>
                      <p className="truncate text-xs text-(--d-ink-2)">{u.email}</p>
                    </div>
                    <Button size="sm" variant="success" disabled={approving === u.id} onClick={() => void approve(u)} className="min-w-[92px]">
                      {approving === u.id ? <Spinner /> : "Approve"}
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
