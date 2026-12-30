"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import ctmLogo from "@/public/images/website/brand/ctm-logo.png";
import ctmLogoLight from "@/public/images/website/brand/ctm-logo-light.png";
import { DASHBOARD_HOME, dashboardNav, tabBarFor } from "../constants/navigation";
import { USERS_CHANGED_EVENT, useSidebarMode, useTheme } from "../lib/preferences";
import { fetchUsers, logout } from "../lib/usersApi";
import { DashboardUserProvider, type SessionUser } from "./DashboardContext";
import { Avatar, ConfirmDialog, Icon, IconTile } from "./ui";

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
 * The sidebar (desktop): a light rail with the logo, the navigation and the
 * signed-in user. Short mode (desktop, `collapsed:`): icons only, with tooltips.
 */
function Sidebar({ user, pending, onSignOut }: { user: SessionUser; pending: number | null; onSignOut: () => void }) {
  const isCurrent = useIsCurrent();
  const items = dashboardNav.filter((item) => !item.adminOnly || user.role === "admin");
  const groups = [
    { label: "Workspace", items: items.filter((i) => !i.adminOnly) },
    { label: "Admin", items: items.filter((i) => i.adminOnly) },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="relative flex h-full flex-col border-r border-(--d-line) bg-(color:--d-paper) text-(--d-ink)">
      <div className="flex h-16 items-center px-5 collapsed:justify-center collapsed:px-0">
        <Link href={DASHBOARD_HOME} aria-label="Dashboard home" className="collapsed:hidden">
          <Image src={ctmLogo} alt="Creative Thinks Media" className="h-8 w-auto dark:hidden" sizes="120px" priority />
          <Image src={ctmLogoLight} alt="Creative Thinks Media" className="hidden h-8 w-auto dark:block" sizes="120px" />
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
            <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.08em] text-(--d-ink-3) uppercase collapsed:hidden">{group.label}</p>
            <span aria-hidden="true" className="mx-auto mb-2 hidden h-px w-6 bg-(color:--d-line) collapsed:block" />
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const current = isCurrent(item.href);
                const badge = item.adminOnly && item.href.endsWith("/users") && pending ? pending : null;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      aria-label={item.label}
                      className={cn(
                        "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[14px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#ec7346]/60 collapsed:justify-center collapsed:px-0",
                        current ? "bg-(color:--d-tint) font-semibold text-(--d-accent)" : "text-(--d-ink-2) hover:bg-(color:--d-hover) hover:text-(--d-ink)"
                      )}
                    >
                      <span className="relative">
                        <Icon name={item.icon} className={cn("size-[18px]", !current && "text-(--d-ink-3) group-hover:text-(--d-ink)")} />
                        {badge !== null && <span className="absolute -top-1 -right-1 hidden size-2 rounded-full bg-[#f04438] ring-2 ring-(--d-paper) collapsed:block" />}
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

      <div className="space-y-3 border-t border-(--d-line) p-3">
        <div className="collapsed:hidden">
          <ThemeSwitch />
        </div>
        <div className="flex items-center gap-3 rounded-lg p-2 collapsed:flex-col collapsed:p-0">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1 collapsed:hidden">
            <p className="truncate text-[13.5px] font-semibold text-(--d-ink)">{user.name}</p>
            <p className="truncate text-[12px] text-(--d-ink-3) capitalize">{user.role}</p>
          </div>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            onClick={onSignOut}
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-(--d-ink-3) transition hover:bg-(color:--d-hover) hover:text-(--d-ink)"
          >
            <Icon name="logout" className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Light or dark: both options side by side. */
function ThemeSwitch() {
  const { dark, setDark } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-1 rounded-xl bg-(color:--d-chip) p-1">
      {[
        { on: !dark, label: "Light", icon: "sun" as const, value: false },
        { on: dark, label: "Dark", icon: "moon" as const, value: true },
      ].map((o) => (
        <button
          key={o.label}
          type="button"
          role="radio"
          aria-checked={o.on}
          onClick={() => setDark(o.value)}
          className={cn("flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition", o.on ? "bg-(color:--d-paper) text-(--d-ink) shadow-[0_1px_3px_rgba(90,60,30,0.16)]" : "text-(--d-ink-3) hover:text-(--d-ink)")}
        >
          <Icon name={o.icon} className="size-4" /> {o.label}
        </button>
      ))}
    </div>
  );
}

/** The same choice as one icon button, for the top bar. */
function ThemeToggle() {
  const { dark, setDark } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setDark(!dark)}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) transition hover:text-(--d-ink)"
    >
      <Icon name={dark ? "sun" : "moon"} className="size-[18px]" />
    </button>
  );
}

/**
 * Phones and tablets: the app-style tab bar. New blog sits in the middle and
 * "More" opens everything else in a sheet.
 */
function TabBar({ user, pending, moreOpen, onMore }: { user: SessionUser; pending: number | null; moreOpen: boolean; onMore: () => void }) {
  const isCurrent = useIsCurrent();
  const tabs = tabBarFor(user.role === "admin");
  const tab = "relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:text-(--d-accent)";
  const link = (t: (typeof tabs)[number]) => {
    const on = isCurrent(t.href) && !moreOpen;
    return (
      <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={cn(tab, on ? "text-(--d-accent)" : "text-(--d-ink-3)")}>
        <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", on && "bg-(color:--d-tint)")}>
          <Icon name={t.icon} className="size-[21px]" />
        </span>
        {t.short}
      </Link>
    );
  };
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-(--d-line) bg-(color:--d-topbar) pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[560px] md:-translate-x-1/2 md:rounded-3xl md:border md:pb-0 md:shadow-[0_16px_40px_-12px_rgba(90,60,30,0.3)] lg:hidden"
    >
      <div className="flex h-[66px] items-center px-2">
        {tabs.slice(0, 2).map(link)}
        <div className="flex flex-1 justify-center">
          <Link href={`${DASHBOARD_HOME}/blogs/new`} aria-label="Write a new blog" className="flex size-13 -translate-y-3 items-center justify-center rounded-2xl bg-linear-to-br from-[#ee7a4d] to-[#cc4d20] text-white shadow-[0_10px_20px_-6px_rgba(212,89,44,0.6)] transition active:scale-95">
            <Icon name="plus" className="size-6" />
          </Link>
        </div>
        {tabs.slice(2).map(link)}
        <button type="button" onClick={onMore} aria-expanded={moreOpen} className={cn(tab, moreOpen ? "text-(--d-accent)" : "text-(--d-ink-3)")}>
          <span className={cn("relative flex h-7 w-12 items-center justify-center rounded-full", moreOpen && "bg-(color:--d-tint)")}>
            <Icon name="menu" className="size-[21px]" />
            {!!pending && <span className="absolute top-0.5 right-2.5 size-2 rounded-full bg-[#f04438] ring-2 ring-(--d-paper)" />}
          </span>
          More
        </button>
      </div>
    </nav>
  );
}

/** The "More" sheet: every section as an app icon, the theme, and sign out. */
function MoreSheet({ open, user, pending, onClose, onSignOut }: { open: boolean; user: SessionUser; pending: number | null; onClose: () => void; onSignOut: () => void }) {
  const items = dashboardNav.filter((item) => !item.adminOnly || user.role === "admin");
  return (
    <div inert={!open} className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-[#2b1d16]/35 backdrop-blur-[2px] transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute inset-x-0 bottom-0 mx-auto max-h-[88dvh] max-w-[600px] overflow-y-auto rounded-t-3xl border border-b-0 border-(--d-line) bg-(color:--d-paper) px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out",
          open ? "translate-y-0" : "translate-y-full"
        )}
      >
        <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-(color:--d-line-strong)" />
        <div className="mt-4 flex items-center gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-(--d-ink)">{user.name}</p>
            <p className="truncate text-[13px] text-(--d-ink-3)">{user.email}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close menu" className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-(--d-ink-2) hover:bg-(color:--d-hover)">
            <Icon name="close" />
          </button>
        </div>
        <ul className="mt-6 grid grid-cols-3 gap-x-2 gap-y-5">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={onClose} className="flex flex-col items-center gap-2 text-center text-[12.5px] leading-tight font-medium text-(--d-ink)">
                <span className="relative">
                  <IconTile name={item.icon} tone={item.tone} size="lg" />
                  {!!pending && item.href.endsWith("/users") && <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f04438] px-1 text-[11px] font-semibold text-white">{pending}</span>}
                </span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-7">
          <ThemeSwitch />
        </div>
        <button type="button" onClick={onSignOut} className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-(--d-line) text-[14px] font-semibold text-(--d-ink)">
          <Icon name="logout" className="size-[18px]" /> Sign out
        </button>
      </div>
    </div>
  );
}

/**
 * Two parts: the sidebar on the left (full or short, desktop) and the current
 * page on the right, under a translucent top bar. Phones and tablets work like
 * an app instead: a tab bar at the bottom and a "More" sheet.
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
  const writing = /\/blogs\/(new|[^/]+\/(edit|preview))$/.test(pathname);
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
            className="absolute top-[22px] -right-3 z-30 flex size-6 cursor-pointer items-center justify-center rounded-full border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) shadow-[0_2px_6px_rgba(90,60,30,0.15)] transition hover:text-(--d-ink)"
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} className="size-3.5" />
          </button>
        </aside>

        <div className="flex min-w-0 flex-col">
          {/* top bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-(--d-line) bg-(color:--d-topbar) px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <Link href={DASHBOARD_HOME} aria-label="Dashboard home" className="shrink-0 lg:hidden">
              <Image src={ctmLogo} alt="" className="h-7 w-auto dark:hidden" sizes="100px" priority />
              <Image src={ctmLogoLight} alt="" className="hidden h-7 w-auto dark:block" sizes="100px" />
            </Link>
            <span aria-hidden="true" className="h-5 w-px bg-(color:--d-line) lg:hidden" />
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
                  className="relative flex size-10 items-center justify-center rounded-xl border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) transition hover:text-(--d-ink)"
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

          <main className="min-w-0 flex-1 px-4 pt-5 pb-[calc(104px+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:py-9">
            <div className="mx-auto max-w-[1240px]">{children}</div>
          </main>
        </div>

        {/* the blog editor has its own bar at the bottom (Save, Publish) */}
        {!writing && <TabBar user={user} pending={pending} moreOpen={open} onMore={() => setOpen(!open)} />}
        <MoreSheet open={open} user={user} pending={pending} onClose={() => setOpen(false)} onSignOut={requestSignOut} />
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
