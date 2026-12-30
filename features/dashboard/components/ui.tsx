"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/*
 * Dashboard UI kit: a calm, premium admin look. Neutral surfaces with hairline
 * borders and soft shadows, Inter throughout, and one brand accent (CTM
 * terracotta). Colours come from the --d-* variables (dashboard.css), so
 * everything flips with the `dark` class on <html>.
 */
/* ---------------- icons (24px stroke, currentColor) ---------------- */

const iconPaths = {
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  users: "M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.15a3.25 3.25 0 0 1 0 6.2",
  userCheck: "M15 19v-1.5A3.5 3.5 0 0 0 11.5 14h-5A3.5 3.5 0 0 0 3 17.5V19M9 10.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM16 11l2 2 4-4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  shield: "M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
  refresh: "M20 12a8 8 0 1 1-2.35-5.65M20 4v5h-5",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  logout: "M9 4H5v16h4M15 8l4 4-4 4M19 12H9",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  chevronLeft: "M15 6l-6 6 6 6",
  chevronRight: "M9 6l6 6-6 6",
  chevronsLeft: "M11 7l-5 5 5 5M18 7l-5 5 5 5",
  chevronsRight: "M13 7l5 5-5 5M6 7l5 5-5 5",
  alert: "M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  check: "M5 12.5 10 17 19 7",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20a2 2 0 0 0 4 0",
  sparkles: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
  plane: "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z",
  pen: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
  plus: "M12 5v14M5 12h14",
  eye: "M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff: "M3 3l18 18M10.6 5.1A9.7 9.7 0 0 1 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-2.9 3.7M6.6 6.6A16 16 0 0 0 2.5 12S6 19 12 19a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
  star: "M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9L12 3.5Z",
  image: "M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 18M15.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  listOrdered: "M10 6h10M10 12h10M10 18h10M4 4.5h1.5V9M4 9h3M4 14.5a1.5 1.5 0 0 1 3 0c0 1.5-3 2-3 4.5h3",
  quote: "M5 7h5v5H5zM10 12c0 3-1.5 5-4 5.5M14 7h5v5h-5zM19 12c0 3-1.5 5-4 5.5",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  alignLeft: "M4 6h16M4 10h10M4 14h16M4 18h10",
  alignCenter: "M4 6h16M7 10h10M4 14h16M7 18h10",
  alignRight: "M4 6h16M10 10h10M4 14h16M10 18h10",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  redo: "M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
  minus: "M5 12h14",
  strike: "M4 12h16M16 7.5C15.5 5.5 14 4.5 12 4.5c-2.5 0-4 1.3-4 3.2 0 1.5 1 2.4 2.5 3M8 16.5c.5 2 2 3 4 3 2.5 0 4-1.3 4-3.3 0-.8-.3-1.5-.8-2",
  tag: "M3 12V4h8l10 10-8 8L3 12ZM7.5 8.5h.01",
  folder: "M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
  fileText: "M14 3H6v18h12V7l-4-4ZM14 3v4h4M9 12h6M9 16h6",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  cloud: "M7 18a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 8.5a4.75 4.75 0 0 1-.5 9.5H7Z",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  rows: "M4 5h16v5H4zM4 14h16v5H4z",
  inbox: "M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v6H3v-6l2.5-8Z",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  phone: "M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5L16 13l4 1.5v3A2 2 0 0 1 18 19.5 15.5 15.5 0 0 1 4.5 6 2 2 0 0 1 6.5 4Z",
  message: "M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z",
  cursor: "M5 4l6 15 2.2-6.3L19.5 10.5 5 4Z",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  note: "M5 4h14v11l-5 5H5zM14 20v-5h5",
} as const;

export type IconName = keyof typeof iconPaths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={cn("size-5 shrink-0", className)}>
      {filledIcons.includes(name) && <path d={iconPaths[name]} fill="currentColor" fillOpacity={0.16} stroke="none" />}
      <path d={iconPaths[name]} />
    </svg>
  );
}


/** Closed shapes that take a soft fill behind the line (two-tone). */
const filledIcons: readonly IconName[] = ["grid", "users", "userCheck", "clock", "shield", "pen", "bell", "star", "image", "folder", "globe", "fileText", "briefcase", "inbox", "mail", "phone", "message", "cursor", "note", "sparkles", "sun", "moon"];

const tileTones = {
  accent: "from-[#fff1e9] to-[#fddccb] text-[#c24a1f] ring-[#d4592c]/15 dark:from-[#ec7346]/20 dark:to-[#ec7346]/8 dark:text-[#f59a75] dark:ring-[#ec7346]/20",
  blue: "from-[#eef6ff] to-[#d3e6fb] text-[#1f66bd] ring-[#2a78d6]/15 dark:from-[#3987e5]/22 dark:to-[#3987e5]/8 dark:text-[#8fc0f7] dark:ring-[#3987e5]/20",
  green: "from-[#ebfaf3] to-[#cdeedd] text-[#0b7a50] ring-[#0f8f5f]/15 dark:from-[#199e70]/24 dark:to-[#199e70]/8 dark:text-[#6fd3ab] dark:ring-[#199e70]/20",
  gold: "from-[#fff9e8] to-[#fbe7b2] text-[#a16407] ring-[#d99a1c]/20 dark:from-[#f0b03c]/20 dark:to-[#f0b03c]/8 dark:text-[#f3c871] dark:ring-[#f0b03c]/20",
  violet: "from-[#f5f2ff] to-[#e0d8fb] text-[#5b3fc4] ring-[#6a4ce2]/15 dark:from-[#8d78ee]/22 dark:to-[#8d78ee]/8 dark:text-[#b9abf8] dark:ring-[#8d78ee]/20",
} as const;
export type TileTone = keyof typeof tileTones;

/** A two-tone icon on a softly shaded tile. */
export function IconTile({ name, tone = "accent", size = "md", className }: { name: IconName; tone?: TileTone; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-linear-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(90,60,30,0.08)] ring-1 ring-inset dark:shadow-none",
        size === "sm" ? "size-9 rounded-[10px]" : size === "lg" ? "size-13 rounded-2xl" : "size-11 rounded-xl",
        tileTones[tone],
        className
      )}
    >
      <Icon name={name} className={size === "sm" ? "size-[18px]" : size === "lg" ? "size-6" : "size-[21px]"} />
    </span>
  );
}

/* ---------------- buttons ---------------- */

const buttonVariants = {
  primary:
    "bg-(color:--d-accent) text-white shadow-[0_1px_2px_rgba(16,24,40,0.12),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-(color:--d-accent-deep)",
  secondary:
    "border border-(--d-line) bg-(color:--d-paper) text-(--d-ink) shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:border-(--d-line-strong) hover:bg-(color:--d-paper-2)",
  success: "bg-[#16825d] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12),inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-[#126f4f]",
  danger: "bg-[#d92d20] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12),inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-[#b42318]",
  ghost: "text-(--d-ink-2) hover:bg-(color:--d-hover) hover:text-(--d-ink)",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

/** Button styles, also used for links that look like buttons. */
export function buttonClasses(variant: ButtonVariant = "secondary", size: "sm" | "md" = "md", className?: string) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-inter font-semibold whitespace-nowrap transition-[background-color,border-color,box-shadow,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--d-accent) active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" ? "h-8 px-3 text-[13px]" : "h-9.5 px-4 text-[14px]",
    buttonVariants[variant],
    className
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: "sm" | "md" }) {
  return <button type="button" className={buttonClasses(variant, size, className)} {...props} />;
}

export function Spinner({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} />;
}

/* ---------------- badges ---------------- */

const badgeTones = {
  green: "bg-[#ecfdf3] text-[#067647] ring-[#067647]/15 dark:bg-[#12b76a]/12 dark:text-[#47cd89] dark:ring-[#47cd89]/20",
  amber: "bg-[#fef3f2] text-[#b42318] ring-[#b42318]/15 dark:bg-[#f04438]/12 dark:text-[#f97066] dark:ring-[#f97066]/20",
  blue: "bg-[#eff8ff] text-[#175cd3] ring-[#175cd3]/15 dark:bg-[#2e90fa]/12 dark:text-[#84caff] dark:ring-[#84caff]/20",
  gray: "bg-(color:--d-chip) text-(--d-ink-2) ring-(--d-line)",
  brass: "bg-[#fffaeb] text-[#b54708] ring-[#b54708]/15 dark:bg-[#f79009]/12 dark:text-[#fdb022] dark:ring-[#fdb022]/20",
} as const;

const badgeDots = { green: "bg-[#17b26a]", amber: "bg-[#f04438]", blue: "bg-[#2e90fa]", gray: "bg-(color:--d-ink-3)", brass: "bg-[#f79009]" } as const;

/** A status pill: Active, Pending, Admin… */
export function Badge({ tone = "gray", dot = true, children, className }: { tone?: keyof typeof badgeTones; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 font-inter text-[12px] leading-none font-medium whitespace-nowrap ring-1 ring-inset", badgeTones[tone], className)}>
      {dot && <span aria-hidden="true" className={cn("size-1.5 rounded-full", badgeDots[tone])} />}
      {children}
    </span>
  );
}

/* ---------------- surfaces ---------------- */

/** A surface card. */
export function Card({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("relative rounded-xl border border-(--d-line) bg-(color:--d-paper) shadow-[0_1px_2px_rgba(16,24,40,0.04),0_1px_3px_rgba(16,24,40,0.03)]", className)} {...props}>
      {children}
    </div>
  );
}

const avatarColors = [
  "bg-[#fdead7] text-[#b93815] dark:bg-[#ef6820]/15 dark:text-[#f7b27a]",
  "bg-[#dcfae6] text-[#067647] dark:bg-[#17b26a]/15 dark:text-[#75e0a7]",
  "bg-[#d1e9ff] text-[#175cd3] dark:bg-[#2e90fa]/15 dark:text-[#84caff]",
  "bg-[#fef0c7] text-[#93370d] dark:bg-[#f79009]/15 dark:text-[#fec84b]",
  "bg-[#ebe9fe] text-[#5925dc] dark:bg-[#7a5af8]/15 dark:text-[#bdb4fe]",
];

/** Initials in a soft tinted circle. */
export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  const color = avatarColors[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % avatarColors.length];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-inter font-semibold ring-1 ring-black/5 dark:ring-white/10",
        size === "sm" ? "size-8 text-[12px]" : size === "lg" ? "size-12 text-[16px]" : "size-10 text-[14px]",
        color,
        className
      )}
    >
      {initials}
    </span>
  );
}

/** Page title block: small accent eyebrow, title, one-line description and actions on the right. */
export function PageHeader({ eyebrow, icon = "fileText", title, description, actions }: { eyebrow?: string; icon?: IconName; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* the page's icon on a small stack of paper */}
      <span aria-hidden="true" className="relative mr-2 hidden h-[84px] w-[70px] shrink-0 sm:block">
        <span className="absolute inset-0 -rotate-8 rounded-md bg-[#dfe9f3] shadow-[0_4px_10px_-4px_rgba(90,60,30,0.25)] dark:bg-[#26313d]" />
        <span className="absolute inset-0 rotate-5 rounded-md bg-[#ffe9b0] shadow-[0_4px_10px_-4px_rgba(90,60,30,0.25)] dark:bg-[#3d3420]" />
        <span className="absolute inset-0 -rotate-1 rounded-md bg-white shadow-[0_6px_14px_-5px_rgba(90,60,30,0.3)] [clip-path:polygon(0_0,calc(100%-16px)_0,100%_16px,100%_100%,0_100%)] dark:bg-[#212126]" />
        <span className="absolute -top-px -right-px size-4 -rotate-1 rounded-bl-md bg-[#e9e2d6] [clip-path:polygon(0_0,100%_100%,0_100%)] dark:bg-[#3a3a42]" />
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-(--d-accent)">
          <Icon name={icon} className="size-7" />
          <span className="h-[3px] w-8 rounded-full bg-(color:--d-line)" />
        </span>
      </span>
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="text-[12.5px] font-semibold tracking-[0.06em] text-(--d-accent) uppercase">{eyebrow}</p>}
        <h1 className="mt-1.5 text-[26px] leading-[1.15] font-semibold tracking-[-0.025em] text-(--d-ink) sm:text-[30px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-[640px] text-[15px] leading-relaxed text-(--d-ink-2)">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- stat card ---------------- */

const statTones = {
  yellow: { tile: "bg-[#fffaeb] text-[#dc6803] dark:bg-[#f79009]/12 dark:text-[#fdb022]", bar: "bg-[#f79009]" },
  green: { tile: "bg-[#ecfdf3] text-[#079455] dark:bg-[#17b26a]/12 dark:text-[#47cd89]", bar: "bg-[#17b26a]" },
  pink: { tile: "bg-[#fef3f2] text-[#d92d20] dark:bg-[#f04438]/12 dark:text-[#f97066]", bar: "bg-[#f04438]" },
  blue: { tile: "bg-[#eff8ff] text-[#1570ef] dark:bg-[#2e90fa]/12 dark:text-[#84caff]", bar: "bg-[#2e90fa]" },
} as const;

/** A KPI tile: icon, label, big number and a thin share bar. Clickable when it filters a list. */
export function StatCard({
  label,
  value,
  total,
  icon,
  tone,
  hint,
  onClick,
}: {
  label: string;
  value: number | undefined;
  total?: number;
  icon: IconName;
  tone: keyof typeof statTones;
  hint?: string;
  onClick?: () => void;
}) {
  const t = statTones[tone];
  const share = value !== undefined && total ? Math.round((value / total) * 100) : null;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "group relative block rounded-xl border border-(--d-line) bg-(color:--d-paper) p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-[border-color,box-shadow] duration-200 sm:p-5",
        onClick && "cursor-pointer hover:border-(--d-line-strong) hover:shadow-[0_4px_12px_-2px_rgba(16,24,40,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--d-accent)"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] leading-tight font-medium text-(--d-ink-2)">{label}</span>
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", t.tile)}>
          <Icon name={icon} className="size-4" />
        </span>
      </div>
      <div className="mt-3 text-[28px] leading-none font-semibold tracking-[-0.02em] text-(--d-ink) tabular-nums sm:text-[32px]">
        {value ?? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-(color:--d-chip) align-middle" />}
      </div>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-(color:--d-chip)">
        <div className={cn("h-full rounded-full transition-[width] duration-700", t.bar)} style={{ width: `${share ?? 0}%` }} />
      </div>
      <span className="mt-2 flex items-center justify-between gap-2 text-[12px] text-(--d-ink-3)">
        <span className="truncate">{hint ?? (share !== null ? `${share}% of total` : " ")}</span>
        {onClick && <Icon name="arrowRight" className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />}
      </span>
    </Tag>
  );
}

/* ---------------- notice (empty / error / no-access states) ---------------- */

export function Notice({ tone = "neutral", icon, title, text, action, className }: { tone?: "neutral" | "error"; icon?: IconName; title: string; text?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div role={tone === "error" ? "alert" : undefined} className={cn("flex flex-col items-center px-6 py-14 text-center", className)}>
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-full ring-8",
          tone === "error" ? "bg-[#fee4e2] text-[#d92d20] ring-[#fef3f2] dark:bg-[#f04438]/15 dark:text-[#f97066] dark:ring-[#f04438]/5" : "bg-(color:--d-chip) text-(--d-ink-2) ring-(--d-paper-2)"
        )}
      >
        <Icon name={icon ?? (tone === "error" ? "alert" : "inbox")} className="size-5" />
      </span>
      <p className="mt-5 text-[16px] font-semibold text-(--d-ink)">{title}</p>
      {text && <p className="mt-1 max-w-[380px] text-[14px] leading-relaxed text-(--d-ink-2)">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------------- tabs + search ---------------- */

export const tabListClass = "flex max-w-full gap-1 overflow-x-auto border-b border-(--d-line) [scrollbar-width:none]";

export function tabClass(selected: boolean) {
  return cn(
    "relative -mb-px flex h-10 shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 font-inter text-[13.5px] font-medium transition-colors",
    selected ? "border-(--d-accent) text-(--d-ink)" : "border-transparent text-(--d-ink-3) hover:text-(--d-ink)"
  );
}

export function tabCountClass(selected: boolean, alert?: boolean) {
  return cn(
    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
    alert ? "bg-[#f04438] text-white" : selected ? "bg-(color:--d-accent)/12 text-(--d-accent)" : "bg-(color:--d-chip) text-(--d-ink-2)"
  );
}

export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={cn("relative flex w-full items-center", className)}>
      <span className="sr-only">{placeholder}</span>
      <Icon name="search" className="pointer-events-none absolute left-3 size-4 text-(--d-ink-3)" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn(inputClass, "h-10 pl-9 text-[14px]")} />
    </label>
  );
}

/* ---------------- confirm dialog ---------------- */

export function ConfirmDialog({
  open,
  tone = "danger",
  icon = "alert",
  title,
  children,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  tone?: "danger" | "warning" | "primary";
  icon?: IconName;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const iconTone = {
    danger: "bg-[#fee4e2] text-[#d92d20] ring-[#fef3f2] dark:bg-[#f04438]/15 dark:text-[#f97066] dark:ring-[#f04438]/5",
    warning: "bg-[#fef0c7] text-[#dc6803] ring-[#fffaeb] dark:bg-[#f79009]/15 dark:text-[#fdb022] dark:ring-[#f79009]/5",
    primary: "bg-[#d1e9ff] text-[#1570ef] ring-[#eff8ff] dark:bg-[#2e90fa]/15 dark:text-[#84caff] dark:ring-[#2e90fa]/5",
  }[tone];

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel(); // click on the backdrop
      }}
      className="m-auto w-[min(440px,calc(100vw-32px))] overflow-visible bg-transparent p-0 font-inter backdrop:bg-[#0c111d]/60 backdrop:backdrop-blur-sm open:animate-[dialog-in_0.2s_ease-out]"
    >
      {open && (
        <div className="rounded-2xl border border-(--d-line) bg-(color:--d-paper) p-6 shadow-[0_24px_48px_-12px_rgba(16,24,40,0.25)]">
          <span className={cn("flex size-11 items-center justify-center rounded-full ring-8", iconTone)}>
            <Icon name={icon} className="size-5" />
          </span>
          <h2 className="mt-5 text-[18px] leading-snug font-semibold text-(--d-ink)">{title}</h2>
          <div className="mt-1.5 text-[14px] leading-relaxed text-(--d-ink-2)">{children}</div>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Button disabled={busy} onClick={onCancel} autoFocus>
              Cancel
            </Button>
            <Button variant={tone === "primary" ? "primary" : tone === "warning" ? "primary" : "danger"} disabled={busy} onClick={onConfirm}>
              {busy ? <Spinner /> : confirmLabel}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/* ---------------- form pieces ---------------- */

/** Boxed input used across forms. */
export const inputClass =
  "w-full rounded-lg border border-(--d-line) bg-(color:--d-input) px-3 text-[14.5px] text-(--d-ink) shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-(--d-ink-3) hover:border-(--d-line-strong) focus:border-(--d-accent) focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--d-accent)_14%,transparent)] disabled:opacity-60 aria-invalid:border-[#f04438]";

export function Field({
  label,
  hint,
  error,
  counter,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  counter?: { value: number; max: number; ideal?: number };
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  const over = counter && counter.value > counter.max;
  const good = counter?.ideal !== undefined && counter.value > 0 && counter.value <= counter.ideal;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13.5px] font-medium text-(--d-ink)">
          {label}
        </label>
        {counter && (
          <span className={cn("text-[12px] font-medium tabular-nums", over ? "text-[#d92d20]" : good ? "text-[#079455] dark:text-[#47cd89]" : "text-(--d-ink-3)")}>
            {counter.value}/{counter.ideal ?? counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#d92d20] dark:text-[#f97066]">
          <Icon name="alert" className="size-3.5" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12.5px] leading-snug text-(--d-ink-3)">{hint}</p>
      ) : null}
    </div>
  );
}

/** An on/off switch, optionally with a label and a one-line description. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
  tone = "green",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  tone?: "green" | "brass" | "accent";
}) {
  const on = { green: "bg-[#17b26a]", brass: "bg-[#f79009]", accent: "bg-(color:--d-accent)" }[tone];
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--d-accent) disabled:cursor-not-allowed disabled:opacity-50",
        checked ? on : "bg-(color:--d-line-strong)"
      )}
    >
      <span className={cn("size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(16,24,40,0.2)] transition-transform duration-200", checked && "translate-x-5")} />
    </button>
  );
  if (!description) return control;
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[14px] font-medium text-(--d-ink)">{label}</span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-(--d-ink-3)">{description}</span>
      </span>
      {control}
    </div>
  );
}

/** A card with a title row (icon, eyebrow, title, actions) and a body. */
export function Panel({
  eyebrow,
  title,
  icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  eyebrow?: string;
  title: string;
  icon?: IconName;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-3 border-b border-(--d-line) px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-(--d-line) bg-(color:--d-paper-2) text-(--d-ink-2)">
              <Icon name={icon} className="size-4" />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="text-[11.5px] font-medium text-(--d-ink-3)">{eyebrow}</p>}
            <h2 className="truncate text-[15px] leading-tight font-semibold text-(--d-ink)">{title}</h2>
          </div>
        </div>
        {actions}
      </div>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

/* ---------------- toast ---------------- */

export type ToastState = { id: number; tone: "success" | "error"; text: string } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(id);
  }, [toast]);
  const notify = useCallback((tone: "success" | "error", text: string) => setToast((t) => ({ id: (t?.id ?? 0) + 1, tone, text })), []);
  return { toast, notify };
}

export function Toast({ toast }: { toast: ToastState }) {
  if (!toast) return null;
  const ok = toast.tone === "success";
  return (
    <div
      key={toast.id}
      role={ok ? "status" : "alert"}
      className="fixed right-4 bottom-[calc(96px+env(safe-area-inset-bottom))] z-[60] lg:bottom-4 flex max-w-[min(400px,calc(100vw-32px))] items-start gap-3 rounded-xl border border-white/10 bg-[#18181b] py-3 pr-4 pl-3 font-inter text-[14px] leading-snug text-white shadow-[0_16px_32px_-8px_rgba(16,24,40,0.35)] animate-[toast-in_0.25s_ease-out] max-lg:bottom-24 dark:bg-[#27272a]"
    >
      <span className={cn("mt-px flex size-5 shrink-0 items-center justify-center rounded-full", ok ? "bg-[#17b26a]" : "bg-[#f04438]")}>
        <Icon name={ok ? "check" : "alert"} className="size-3" />
      </span>
      {toast.text}
    </div>
  );
}
