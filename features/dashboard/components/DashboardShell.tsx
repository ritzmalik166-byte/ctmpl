"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import ctmLogoLight from "@/public/images/website/brand/ctm-logo-light.png";
import { DASHBOARD_HOME, dashboardNav } from "../constants/navigation";
import { USERS_CHANGED_EVENT, useSidebarMode, useTheme } from "../lib/preferences";
import { fetchUsers, logout } from "../lib/usersApi";
import { DashboardUserProvider, type SessionUser } from "./DashboardContext";
import { Avatar, ConfirmDialog, Icon } from "./ui";

function useIsCurrent() {
  const pathname = usePathname();
  return (href: string) => (href === DASHBOARD_HOME ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
}

/** Pending sign-ups count for the bell and the nav badge (admins only); refreshes after user changes. */
function usePendingCount(enabled: boolean) {
  const [count, setCount] = useState<number | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const load = () =>
      fetchUsers({ status: "pending", q: "", page: 1, limit: 1 }).then((r) => {
        if (alive && r.ok) setCount(r.counts.pending);
      });
    void load();
    window.addEventListener(USERS_CHANGED_EVENT, load);
    return () => {
      alive = false;
      window.removeEventListener(USERS_CHANGED_EVENT, load);
    };
  }, [enabled, pathname]);
  return count;
}

/**
 * The sidebar: a deep graphite rail with the logo, the navigation and the
 * signed-in user. Short mode (desktop, `collapsed:`): icons only, with tooltips.
 */
function Sidebar({ user, pending, onNavigate, onSignOut }: { user: SessionUser; pending: number | null; onNavigate?: () => void; onSignOut: () => void }) {
  const isCurrent = useIsCurrent();
  const items = dashboardNav.filter((item) => !item.adminOnly || user.role === "admin");
  const groups = [
    { label: "Workspace", items: items.filter((i) => !i.adminOnly) },
    { label: "Admin", items: items.filter((i) => i.adminOnly) },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="relative flex h-full flex-col border-r border-white/[0.06] bg-[#0f0f12] text-[#e7e7ea]">
      <div className="flex h-16 items-center px-5 collapsed:justify-center collapsed:px-0">
        <Link href={DASHBOARD_HOME} onClick={onNavigate} aria-label="Dashboard home" className="collapsed:hidden">
          <Image src={ctmLogoLight} alt="Creative Thinks Media" className="h-7 w-auto" sizes="120px" priority />
        </Link>
        <Link
          href={DASHBOARD_HOME}
          aria-label="Dashboard home"
          className="hidden size-9 items-center justify-center rounded-lg bg-linear-to-br from-[#ec7346] to-[#c2461b] text-[12px] font-bold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] collapsed:flex"
        >
          CTM
        </Link>
      </div>

      <nav aria-label="Dashboard" className="mt-2 flex-1 overflow-y-auto px-3 collapsed:px-2">
        {groups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.08em] text-[#6b6b76] uppercase collapsed:hidden">{group.label}</p>
            <span aria-hidden="true" className="mx-auto mb-2 hidden h-px w-6 bg-white/10 collapsed:block" />
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const current = isCurrent(item.href);
                const badge = item.adminOnly && item.href.endsWith("/users") && pending ? pending : null;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={current ? "page" : undefined}
                      aria-label={item.label}
                      className={cn(
                        "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[14px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#ec7346]/60 collapsed:justify-center collapsed:px-0",
                        current ? "bg-white/[0.07] text-white" : "text-[#9d9da8] hover:bg-white/[0.04] hover:text-white"
                      )}
                    >
                      <span aria-hidden="true" className={cn("absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#ec7346] transition-opacity", current ? "opacity-100" : "opacity-0")} />
                      <span className="relative">
                        <Icon name={item.icon} className={cn("size-[18px]", current ? "text-[#ec7346]" : "text-[#7c7c88] group-hover:text-[#c9c9d1]")} />
                        {badge !== null && <span className="absolute -top-1 -right-1 hidden size-2 rounded-full bg-[#f04438] ring-2 ring-[#0f0f12] collapsed:block" />}
                      </span>
                      <span className="min-w-0 flex-1 truncate collapsed:hidden">{item.label}</span>
                      {badge !== null && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f04438] px-1.5 text-[11px] font-semibold text-white tabular-nums collapsed:hidden">{badge}</span>
                      )}
                      {/* tooltip in short mode */}
                      <span className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 rounded-md border border-white/10 bg-[#1c1c21] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 collapsed:block">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <div className="flex items-center gap-3 rounded-lg p-2 collapsed:flex-col collapsed:p-0">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1 collapsed:hidden">
            <p className="truncate text-[13.5px] font-semibold text-white">{user.name}</p>
            <p className="truncate text-[12px] text-[#7c7c88] capitalize">{user.role}</p>
          </div>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            onClick={onSignOut}
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#8a8a95] transition hover:bg-white/[0.06] hover:text-white"
          >
            <Icon name="logout" className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Light / dark switch: a compact icon button. */
function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition hover:text-(--d-ink)"
    >
      <Icon name={dark ? "sun" : "moon"} className="size-[18px]" />
    </button>
  );
}

/**
 * Two parts: the sidebar on the left (full or short on desktop, a drawer on
 * phones/tablets) and the current page on the right, under a translucent top
 * bar (breadcrumb, approvals bell, theme switch, user).
 */
export function DashboardShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [askSignOut, setAskSignOut] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { collapsed, toggle: toggleSidebar } = useSidebarMode();
  const isAdmin = user.role === "admin";
  const pending = usePendingCount(isAdmin);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = dashboardNav.find((i) => (i.href === DASHBOARD_HOME ? pathname === i.href : pathname.startsWith(i.href)));
  const requestSignOut = () => {
    setOpen(false);
    setAskSignOut(true);
  };
  const signOut = async () => {
    setLeaving(true);
    await logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <DashboardUserProvider user={user}>
      <div className="dash-wall min-h-svh font-inter text-(--d-ink) lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:transition-[grid-template-columns] lg:duration-300 collapsed:grid-cols-[72px_minmax(0,1fr)]">
        <aside className="sticky top-0 z-40 hidden h-svh lg:block">
          <Sidebar user={user} pending={pending} onSignOut={requestSignOut} />
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute top-[22px] -right-3 z-30 flex size-6 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#1c1c21] text-[#a5a5b0] shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition hover:text-white"
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} className="size-3.5" />
          </button>
        </aside>

        {/* phones / tablets: drawer */}
        <div inert={!open} className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")}>
          <div onClick={() => setOpen(false)} className={cn("absolute inset-0 bg-[#0c111d]/60 backdrop-blur-sm transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={cn("absolute inset-y-0 left-0 w-[min(280px,86vw)] transition-transform duration-300 ease-out", open ? "translate-x-0" : "-translate-x-full")}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-3.5 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-lg text-[#a5a5b0] hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" />
            </button>
            <Sidebar user={user} pending={pending} onNavigate={() => setOpen(false)} onSignOut={requestSignOut} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          {/* top bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-(--d-line) bg-(color:--d-topbar) px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-(--d-ink-2) hover:bg-(color:--d-hover) lg:hidden"
            >
              <Icon name="menu" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium">
              {current && current.href !== DASHBOARD_HOME && (
                <>
                  <Link href={DASHBOARD_HOME} className="hidden text-(--d-ink-3) transition-colors hover:text-(--d-ink) sm:inline">
                    Dashboard
                  </Link>
                  <Icon name="chevronRight" className="hidden size-3.5 text-(--d-line-strong) sm:block" />
                </>
              )}
              <span className="truncate text-(--d-ink)">{current?.label ?? "Dashboard"}</span>
            </nav>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              {isAdmin && (
                <Link
                  href="/admin-dashboard/users"
                  aria-label={pending ? `${pending} users waiting for approval` : "No pending approvals"}
                  title="Pending approvals"
                  className="relative flex size-9 items-center justify-center rounded-lg border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition hover:text-(--d-ink)"
                >
                  <Icon name="bell" className="size-[18px]" />
                  {!!pending && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#f04438] px-1 text-[10px] font-semibold text-white ring-2 ring-(--d-bg)">
                      {pending}
                    </span>
                  )}
                </Link>
              )}
              <ThemeToggle />
              <span className="mx-1 hidden h-6 w-px bg-(color:--d-line) sm:block" />
              <div className="hidden items-center gap-2.5 sm:flex">
                <Avatar name={user.name} size="sm" />
                <div className="hidden leading-tight md:block">
                  <p className="text-sm font-semibold text-(--d-ink)">{user.name.split(" ")[0]}</p>
                  <p className="text-[12px] text-(--d-ink-3) capitalize">{user.role}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <div className="mx-auto max-w-[1240px]">{children}</div>
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={askSignOut}
        tone="warning"
        icon="logout"
        title="Sign out of the dashboard?"
        confirmLabel="Sign out"
        busy={leaving}
        onCancel={() => setAskSignOut(false)}
        onConfirm={() => void signOut()}
      >
        You&apos;ll be signed out of the dashboard. To come back in, you&apos;ll need your password and a fresh one-time code.
      </ConfirmDialog>
    </DashboardUserProvider>
  );
}
