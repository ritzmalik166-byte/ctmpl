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

/** Round brass floor button, as in the lobby's lift (lit on the current page). */
function FloorButton({ label, lit }: { label: string; lit: boolean }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full font-inter text-[14px] leading-none font-bold text-[#3a2e1c] transition-[box-shadow,filter] duration-300",
        lit
          ? "bg-[radial-gradient(circle_at_50%_30%,#ffe98f,#f6c93e_55%,#dca523)] shadow-[0_2px_4px_rgba(90,60,10,0.3),0_0_16px_rgba(246,196,60,0.6)]"
          : "bg-linear-to-b from-[#f1d798] via-[#d9b56c] to-[#b48d48] shadow-[0_2px_4px_rgba(60,40,10,0.28)] group-hover:brightness-110"
      )}
    >
      {label}
    </span>
  );
}

/**
 * The sidebar: the lobby at night (night panel, brass), with the building
 * directory board as navigation; each page is a floor with a brass button.
 * Short mode (desktop, `collapsed:`): just the floor buttons, with tooltips.
 */
function Sidebar({ user, pending, onNavigate, onSignOut }: { user: SessionUser; pending: number | null; onNavigate?: () => void; onSignOut: () => void }) {
  const isCurrent = useIsCurrent();
  const items = dashboardNav.filter((item) => !item.adminOnly || user.role === "admin");

  return (
    <div className="relative flex h-full flex-col bg-night text-chalk shadow-[4px_0_18px_rgba(0,0,0,0.18)] dark:bg-[#151316]">
      <div className="flex h-16 items-center px-5 collapsed:justify-center collapsed:px-0">
        <Link href={DASHBOARD_HOME} onClick={onNavigate} aria-label="Dashboard home" className="collapsed:hidden">
          <Image src={ctmLogoLight} alt="Creative Thinks Media" className="h-8 w-auto" sizes="120px" priority />
        </Link>
        {/* short mode: a CTM postage stamp */}
        <Link
          href={DASHBOARD_HOME}
          aria-label="Dashboard home"
          className="hidden rotate-[4deg] border-[3px] border-dashed border-[#c9a472] bg-[#fbf3e6] p-[3px] shadow-[0_3px_5px_rgba(0,0,0,0.3)] collapsed:block"
        >
          <span className="flex size-9 flex-col items-center justify-center bg-[#1f7a3d] leading-none">
            <span className="font-instrument text-[12px] font-bold text-[#fbf3e6]">CTM</span>
            <span className="mt-0.5 font-typewriter text-[6px] font-bold tracking-[1px] text-[#f7e08a]">POST</span>
          </span>
        </Link>
      </div>

      <nav
        aria-label="Dashboard"
        className="mx-3 mt-4 rounded-md border-[3px] border-brass bg-(color:--d-board) p-2 shadow-[0_10px_22px_rgba(0,0,0,0.35),inset_0_0_0_1px_rgba(255,255,255,0.35)] collapsed:mx-2 collapsed:p-1 dark:shadow-[0_10px_22px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(200,162,82,0.15)]"
      >
        <div className="flex items-baseline justify-between border-b border-[rgba(60,50,40,0.35)] px-2 pt-1 pb-3 font-inter text-[10px] leading-none font-medium tracking-[0.2em] text-[#898077] uppercase collapsed:hidden dark:border-[rgba(200,162,82,0.25)]">
          <span>Directory</span>
          <span>
            {items.length} {items.length === 1 ? "floor" : "floors"}
          </span>
        </div>
        <ol className="flex flex-col">
          {items.map((item, i) => {
            const current = isCurrent(item.href);
            const badge = item.adminOnly && pending ? pending : null;
            const floor = i === 0 ? "G" : String(i);
            return (
              <li key={item.href} className="border-b border-[rgba(70,58,44,0.13)] last:border-b-0 collapsed:border-b-0 dark:border-[rgba(200,162,82,0.12)]">
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={current ? "page" : undefined}
                  aria-label={item.label}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-[4px] py-2.5 pr-3 pl-3 outline-none transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#b84530] collapsed:justify-center collapsed:p-1.5",
                    current ? "bg-(color:--d-board-hover)" : "hover:bg-(color:--d-board-hover)/60"
                  )}
                >
                  <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-[3px] rounded-l-[4px] bg-[#b84530] transition-opacity collapsed:hidden", current ? "opacity-100" : "opacity-0")} />
                  <span className="relative">
                    <FloorButton label={floor} lit={current} />
                    {badge !== null && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e05a47] px-1 text-[10px] font-bold text-white ring-2 ring-(--d-board)">
                        {badge}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1 collapsed:hidden">
                    <span className="flex items-center gap-2 font-inter text-[15px] leading-tight font-semibold text-(--d-board-ink)">
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 font-inter text-[11px] leading-tight text-[#7a7168] dark:text-[#a89f92]">
                      <Icon name={item.icon} className="size-3" />
                      {floor === "G" ? "Ground floor" : `Floor ${floor}`}
                    </span>
                  </span>
                  {current && (
                    <svg aria-hidden="true" viewBox="0 0 16 14" className="h-3 w-3.5 shrink-0 text-[#b84530] collapsed:hidden">
                      <path d="M1 7h13M8.5 1.5 14 7l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {/* tooltip in short mode */}
                  <span className="pointer-events-none absolute top-1/2 left-full z-50 ml-4 hidden -translate-y-1/2 rotate-[-2deg] bg-[#fbe9a6] px-3 py-1.5 font-caveat text-[18px] font-bold whitespace-nowrap text-[#4a3b17] opacity-0 shadow-[0_6px_10px_-4px_rgba(0,0,0,0.45)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 collapsed:block">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <p className="mx-5 mt-5 font-caveat text-[19px] leading-tight text-[#a89f92] collapsed:hidden">More floors opening soon — categories, media, enquiries…</p>

      <div className="mt-auto p-3">
        <div className="flex items-center gap-3 rounded-lg bg-night-panel p-2.5 shadow-[inset_0_0_0_1px_rgba(200,162,82,0.25)] collapsed:flex-col collapsed:bg-transparent collapsed:p-0 collapsed:shadow-none dark:bg-[#211f22]">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1 collapsed:hidden">
            <p className="truncate font-inter text-sm font-semibold text-chalk">{user.name}</p>
            <span className="mt-0.5 inline-block rounded-[3px] bg-brass px-1.5 py-px font-typewriter text-[9px] font-bold tracking-[1.2px] text-[#2b2416] uppercase">{user.role}</span>
          </div>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            onClick={onSignOut}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-brass ring-1 ring-[#c8a252]/40 transition hover:bg-brass hover:text-[#2b2416]"
          >
            <Icon name="logout" className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Light / dark switch: a little brass toggle with a sun and a moon. */
function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Lights on" : "Lights off"}
      className="relative flex h-9 w-[68px] cursor-pointer items-center rounded-full bg-(color:--d-chip) p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)] transition-colors"
    >
      <span
        className={cn(
          "absolute top-1 left-1 flex size-7 items-center justify-center rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.3)] transition-transform duration-300",
          dark
            ? "translate-x-[32px] bg-[radial-gradient(circle_at_50%_30%,#e9e4d8,#b9b3a6)] text-[#2f2c30]"
            : "bg-[radial-gradient(circle_at_50%_30%,#ffe98f,#f6c93e_55%,#dca523)] text-[#6b4a0c]"
        )}
      >
        <Icon name={dark ? "moon" : "sun"} className="size-4" />
      </span>
      <Icon name="sun" className={cn("ml-1 size-4 text-(--d-ink-3) transition-opacity", !dark && "opacity-0")} />
      <Icon name="moon" className={cn("mr-1 ml-auto size-4 text-(--d-ink-3) transition-opacity", dark && "opacity-0")} />
    </button>
  );
}

/**
 * Two parts: the lobby sidebar on the left (full or short on desktop, a drawer
 * on phones/tablets) and the office wall on the right with the current page,
 * under a paper top bar (breadcrumb, reception bell, light switch).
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
      <div className="dash-wall min-h-svh font-inter text-(--d-ink) lg:grid lg:grid-cols-[288px_minmax(0,1fr)] lg:transition-[grid-template-columns] lg:duration-300 collapsed:grid-cols-[84px_minmax(0,1fr)]">
        <aside className="sticky top-0 z-40 hidden h-svh lg:block">
          <Sidebar user={user} pending={pending} onSignOut={requestSignOut} />
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute top-[50px] -right-3.5 z-30 flex size-7 cursor-pointer items-center justify-center rounded-full bg-linear-to-b from-[#f1d798] via-[#d9b56c] to-[#b48d48] text-[#3a2e1c] shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition hover:scale-110 hover:brightness-110"
          >
            <Icon name={collapsed ? "chevronsRight" : "chevronsLeft"} className="size-4" />
          </button>
        </aside>

        {/* phones / tablets: drawer */}
        <div inert={!open} className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")}>
          <div onClick={() => setOpen(false)} className={cn("absolute inset-0 bg-[#1c1a1d]/55 backdrop-blur-[2px] transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={cn("absolute inset-y-0 left-0 w-[min(290px,86vw)] transition-transform duration-300 ease-out", open ? "translate-x-0" : "-translate-x-full")}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-3.5 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full text-chalk hover:bg-white/10"
            >
              <Icon name="close" />
            </button>
            <Sidebar user={user} pending={pending} onNavigate={() => setOpen(false)} onSignOut={requestSignOut} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          {/* top bar: a strip of paper with a perforated edge */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b-2 border-dashed border-(--d-line) bg-(color:--d-topbar) px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-(--d-ink-2) hover:bg-(color:--d-hover) lg:hidden"
            >
              <Icon name="menu" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 font-typewriter text-[11px] font-bold tracking-[1.6px] uppercase">
              {current && current.href !== DASHBOARD_HOME && (
                <>
                  <Link href={DASHBOARD_HOME} className="hidden text-(--d-ink-3) hover:text-(--d-accent) sm:inline">
                    Dashboard
                  </Link>
                  <Icon name="chevronRight" className="hidden size-3.5 text-(--d-ink-3) sm:block" />
                </>
              )}
              <span className="truncate text-(--d-ink)">{current?.label ?? "Dashboard"}</span>
            </nav>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              {isAdmin && (
                <Link
                  href="/admin-dashboard/users"
                  aria-label={pending ? `${pending} users waiting for approval` : "No pending approvals"}
                  title="Reception bell: pending approvals"
                  className="group relative flex size-9 items-center justify-center rounded-full text-(--d-ink-2) transition hover:bg-(color:--d-hover) hover:text-(--d-ink)"
                >
                  <Icon name="bell" className="group-hover:animate-[note-sway_0.5s_ease-in-out]" />
                  {!!pending && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e05a47] px-1 text-[10px] font-bold text-white ring-2 ring-(--d-bg)">
                      {pending}
                    </span>
                  )}
                </Link>
              )}
              <ThemeToggle />
              <span className="hidden h-6 w-px bg-(color:--d-line) sm:block" />
              <div className="hidden items-center gap-2.5 sm:flex">
                <Avatar name={user.name} size="sm" />
                <div className="hidden leading-tight md:block">
                  <p className="text-sm font-semibold text-(--d-ink)">{user.name.split(" ")[0]}</p>
                  <p className="font-typewriter text-[10px] font-bold tracking-[1.2px] text-(--d-ink-3) uppercase">{user.role}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto max-w-[1240px]">{children}</div>
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={askSignOut}
        tone="warning"
        icon="logout"
        title="Leaving the office?"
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
