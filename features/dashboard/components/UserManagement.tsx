"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { announceUsersChanged } from "../lib/preferences";
import {
  deleteUser,
  fetchUsers,
  setUserActive,
  type DashboardUser,
  type UserStatusFilter,
  type UsersResponse,
} from "../lib/usersApi";
import { useDashboardUser } from "./DashboardContext";
import { Avatar, Badge, Button, Card, ConfirmDialog, Icon, PageHeader, Spinner, StatCard, Toast, inputClass, tabClass, tabCountClass, tabListClass, type ToastState } from "./ui";

const PAGE_SIZE = 10;

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const formatDate = (value: string | null) => (value ? dateFmt.format(new Date(value)) : "—");
const formatNumber = (n: string) => (n.length === 10 ? `+91 ${n.slice(0, 5)} ${n.slice(5)}` : n);

/** Folder tabs; each has its own colour when it's the open one. */
const TABS: { status: UserStatusFilter; label: string; tab: string }[] = [
  { status: "all", label: "All users", tab: "border-[#d16a42]" },
  { status: "active", label: "Active", tab: "border-[#17b26a]" },
  { status: "pending", label: "Pending", tab: "border-[#f04438]" },
];

type Confirm = { kind: "delete" | "deactivate"; user: DashboardUser } | null;

const StatusBadge = ({ active }: { active: boolean }) => <Badge tone={active ? "green" : "amber"}>{active ? "Active" : "Pending"}</Badge>;
const RoleBadge = ({ role }: { role: string }) => <Badge tone={role === "admin" ? "brass" : "blue"}>{role === "admin" ? "Admin" : "Editor"}</Badge>;

const verifiedMark = (ok: boolean, label: string) => (
  <span title={`${label} ${ok ? "verified" : "not verified"}`} className={cn("text-[11px] font-semibold tracking-[0.05em] uppercase", ok ? "text-[#17b26a] dark:text-[#47cd89]" : "text-(--d-ink-3)")}>
    {ok ? "✓" : "·"} {label}
  </span>
);

function RowActions({ user, isMe, busy, onToggle, onDelete }: { user: DashboardUser; isMe: boolean; busy: boolean; onToggle: () => void; onDelete: () => void }) {
  if (isMe) return <span className="text-[13px] font-medium text-(--d-ink-3)">That&apos;s you</span>;
  return (
    <div className="flex items-center justify-end gap-2">
      <Button size="sm" variant={user.isActive ? "secondary" : "success"} disabled={busy} onClick={onToggle} className="min-w-[104px]">
        {busy ? <Spinner /> : user.isActive ? "Deactivate" : (
          <>
            <Icon name="check" className="size-4" /> Approve
          </>
        )}
      </Button>
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        aria-label={`Delete ${user.name}`}
        title="Delete user"
        className="flex size-8 cursor-pointer items-center justify-center rounded-full text-(--d-ink-3) transition hover:bg-[#f04438]/10 hover:text-[#f04438] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="trash" className="size-[18px]" />
      </button>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-(--d-rule) py-4 pr-5 pl-5">
          <span className="size-10 animate-pulse rounded-md bg-(color:--d-chip)" />
          <div className="flex-1 space-y-2">
            <span className="block h-3 w-40 animate-pulse rounded bg-(color:--d-chip)" />
            <span className="block h-3 w-56 animate-pulse rounded bg-(color:--d-chip)" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** User management: the staff register. Filter, search, approve / deactivate and delete. */
export function UserManagement() {
  const me = useDashboardUser();
  const [status, setStatus] = useState<UserStatusFilter>("all");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const notify = useCallback((tone: "success" | "error", text: string) => setToast((t) => ({ id: (t?.id ?? 0) + 1, tone, text })), []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebounced(query);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the request this effect starts
    setLoading(true);
    fetchUsers({ status, q: debounced, page, limit: PAGE_SIZE }).then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (result.ok) {
        setData(result);
        setError("");
        if (result.users.length === 0 && page > 1) setPage((p) => p - 1); // last row of a page removed
      } else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [status, debounced, page, reloadKey]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const refresh = () => setReloadKey((k) => k + 1);
  const pickStatus = (next: UserStatusFilter) => {
    setStatus(next);
    setPage(1);
  };

  const run = async (user: DashboardUser, action: () => ReturnType<typeof deleteUser> | ReturnType<typeof setUserActive>) => {
    setBusyId(user.id);
    const result = await action();
    setBusyId(null);
    setConfirm(null);
    if (result.ok) {
      notify("success", result.message);
      refresh();
      announceUsersChanged();
    } else notify("error", result.message);
  };
  const toggle = (user: DashboardUser) => run(user, () => setUserActive(user.id, !user.isActive));
  const remove = (user: DashboardUser) => run(user, () => deleteUser(user.id));
  const askToggle = (user: DashboardUser) => (user.isActive ? setConfirm({ kind: "deactivate", user }) : void toggle(user));

  if (me.role !== "admin") {
    return (
      <div className="mx-auto mt-10 max-w-[520px] rounded-xl border border-(--d-line) bg-(color:--d-paper) px-6 py-10 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <p className="text-[16px] leading-snug font-semibold text-(--d-ink)">This section is for admins only.</p>
        <p className="mt-1 text-[14px] text-(--d-ink-2)">Ask an admin if you need access.</p>
      </div>
    );
  }

  const users = data?.users ?? [];
  const counts = data?.counts;
  const pagination = data?.pagination;
  const currentUserId = data?.currentUserId ?? me.id;

  return (
    <div className="space-y-8">
      <PageHeader
        icon="users"
        eyebrow="Team and access"
        title="User management"
        description="Everyone who has signed up, who's in, and who's still waiting for your approval."
        actions={
          <Button onClick={refresh} disabled={loading}>
            <Icon name="refresh" className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard label="Total accounts" value={counts?.all} total={counts?.all} icon="users" tone="yellow" hint="All sign-ups" onClick={() => pickStatus("all")} />
        <StatCard label="Active" value={counts?.active} total={counts?.all} icon="userCheck" tone="green" onClick={() => pickStatus("active")} />
        <StatCard label="Pending approval" value={counts?.pending} total={counts?.all} icon="clock" tone="pink" onClick={() => pickStatus("pending")} />
        <StatCard label="Admins" value={counts?.admins} total={counts?.all} icon="shield" tone="blue" />
      </div>

      {counts && counts.pending > 0 && status !== "pending" && (
        <button
          type="button"
          onClick={() => pickStatus("pending")}
          className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-dashed border-[#f04438]/50 bg-(color:--d-paper) px-4 py-3 text-left transition hover:bg-(color:--d-paper-2)"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#f04438] text-white">
              <Icon name="bell" className="size-[18px]" />
            </span>
            <span className="text-[15px] leading-tight font-medium text-[#b42318] dark:text-[#f97066]">
              {counts.pending} {counts.pending === 1 ? "person is" : "people are"} waiting for approval.
            </span>
          </span>
          <span className="text-[11px] font-semibold tracking-[0.05em] text-[#d92d20] uppercase dark:text-[#f97066]">Review them →</span>
        </button>
      )}

      {/* the list */}
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div role="tablist" aria-label="Filter by status" className={tabListClass}>
            {TABS.map((tab) => {
              const selected = status === tab.status;
              const count = counts?.[tab.status];
              return (
                <button
                  key={tab.status}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => pickStatus(tab.status)}
                  className={tabClass(selected)}
                >
                  {tab.label}
                  {count !== undefined && (
                    <span className={tabCountClass(selected, tab.status === "pending" && count > 0)}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <label className="relative mb-2 flex w-full items-end sm:w-[320px]">
            <span className="sr-only">Search users</span>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--d-ink-3)" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email or mobile"
              className={cn(inputClass, "h-10 pl-9 text-[14px]")}
            />
          </label>
        </div>

        <Card className="mt-4 overflow-hidden">
          {error && !loading && (
            <div role="alert" className="px-6 py-12 text-center">
              <p className="text-[15px] font-medium text-[#d92d20]">{error}</p>
              <Button size="sm" className="mt-3" onClick={refresh}>
                Try again
              </Button>
            </div>
          )}

          {!error && loading && !data && <SkeletonRows />}

          {!error && data && users.length === 0 && (
            <div className="px-6 py-14 pl-5 text-center">
              <p className="text-[20px] font-semibold tracking-[-0.01em] text-(--d-ink)">
                {debounced ? "Nobody by that name." : status === "pending" ? "Nobody's waiting." : "The register is empty."}
              </p>
              <p className="mt-1 text-[14px] text-(--d-ink-2)">
                {debounced ? "Try another name, email or number." : status === "pending" ? "Every request has been handled. Nice work." : "New sign-ups will show up here."}
              </p>
            </div>
          )}

          {!error && users.length > 0 && (
            <div className={cn("transition-opacity", loading && "opacity-60")}>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-(--d-line) text-[11px] font-semibold tracking-[0.05em] text-(--d-ink-2) uppercase">
                      <th className="py-4 pr-3 pl-5">Staff member</th>
                      <th className="px-3 py-4">Mobile</th>
                      <th className="px-3 py-4">Role</th>
                      <th className="px-3 py-4">Status</th>
                      <th className="hidden px-3 py-4 lg:table-cell">Joined</th>
                      <th className="hidden px-3 py-4 xl:table-cell">Last in</th>
                      <th className="py-4 pr-5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const isMe = user.id === currentUserId;
                      return (
                        <tr key={user.id} className={cn("border-b border-(--d-rule) transition-colors last:border-b-0 hover:bg-(color:--d-hover)", !user.isActive && "bg-[#f04438]/[0.035]")}>
                          <td className="py-3 pr-3 pl-5">
                            <div className="flex items-center gap-3">
                              <Avatar name={user.name} />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-(--d-ink)">
                                  {user.name}
                                  {isMe && <span className="ml-2 text-[13px] font-medium text-(--d-accent)">(you)</span>}
                                </p>
                                <p className="truncate text-[13px] text-(--d-ink-2)">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <p className="tabular-nums text-[13px] whitespace-nowrap text-(--d-ink)">{formatNumber(user.number)}</p>
                            <div className="mt-0.5 flex gap-2">
                              {verifiedMark(user.emailVerified, "Email")}
                              {verifiedMark(user.numberVerified, "Mobile")}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <RoleBadge role={user.role} />
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge active={user.isActive} />
                          </td>
                          <td className="hidden px-3 py-3 whitespace-nowrap text-(--d-ink-2) lg:table-cell">{formatDate(user.createdAt)}</td>
                          <td className="hidden px-3 py-3 whitespace-nowrap text-(--d-ink-2) xl:table-cell">{formatDate(user.lastLoginAt)}</td>
                          <td className="py-3 pr-5 pl-3 text-right">
                            <RowActions user={user} isMe={isMe} busy={busyId === user.id} onToggle={() => askToggle(user)} onDelete={() => setConfirm({ kind: "delete", user })} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="md:hidden">
                {users.map((user) => {
                  const isMe = user.id === currentUserId;
                  return (
                    <li key={user.id} className={cn("border-b border-(--d-rule) py-4 pr-4 pl-4 last:border-b-0", !user.isActive && "bg-[#f04438]/[0.035]")}>
                      <div className="flex items-start gap-3">
                        <Avatar name={user.name} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-(--d-ink)">
                              {user.name}
                              {isMe && <span className="ml-1.5 text-[12.5px] font-medium text-(--d-accent)">(you)</span>}
                            </p>
                            <StatusBadge active={user.isActive} />
                          </div>
                          <p className="truncate text-[13px] text-(--d-ink-2)">{user.email}</p>
                          <p className="mt-0.5 tabular-nums text-[12px] text-(--d-ink)">{formatNumber(user.number)}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <RoleBadge role={user.role} />
                            <span className="text-xs text-(--d-ink-3)">Joined {formatDate(user.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <RowActions user={user} isMe={isMe} busy={busyId === user.id} onToggle={() => askToggle(user)} onDelete={() => setConfirm({ kind: "delete", user })} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {pagination && pagination.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--d-line) py-3 pr-4 pl-5">
              <p className="text-[11px] tracking-[0.05em] text-(--d-ink-2) uppercase">
                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </p>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" disabled={pagination.page <= 1 || loading} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                  <Icon name="chevronLeft" className="size-4" />
                  <span className="hidden sm:inline">Prev</span>
                </Button>
                <span className="text-[14px] font-medium text-(--d-ink)">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <Button size="sm" variant="ghost" disabled={pagination.page >= pagination.pages || loading} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                  <span className="hidden sm:inline">Next</span>
                  <Icon name="chevronRight" className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </section>

      <ConfirmDialog
        open={!!confirm}
        tone={confirm?.kind === "delete" ? "danger" : "warning"}
        icon={confirm?.kind === "delete" ? "trash" : "alert"}
        title={confirm?.kind === "delete" ? `Remove ${confirm.user.name}?` : `Switch off ${confirm?.user.name ?? ""}'s pass?`}
        confirmLabel={confirm?.kind === "delete" ? "Yes, delete" : "Yes, deactivate"}
        busy={!!confirm && busyId === confirm.user.id}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          void (confirm.kind === "delete" ? remove(confirm.user) : toggle(confirm.user));
        }}
      >
        {confirm?.kind === "delete"
          ? "Their account is deleted for good. They'd have to sign up again to come back."
          : "They'll lose access to the dashboard right away and see the waiting page until you approve them again."}
      </ConfirmDialog>

      <Toast toast={toast} />
    </div>
  );
}
