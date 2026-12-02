"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import paperPlaneAccent from "@/public/icons/paper-plane-accent.svg";

/*
 * Dashboard UI kit in the website's paper-craft style: paper sheets with a red
 * margin line, sticky notes, rubber stamps, typewriter labels and the
 * terracotta two-tone pill. Colours come from the --d-* variables
 * (dashboard.css), so everything flips to "lobby at night" in dark mode.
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
} as const;

export type IconName = keyof typeof iconPaths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("size-5 shrink-0", className)}>
      <path d={iconPaths[name]} />
    </svg>
  );
}

/* ---------------- buttons: two-tone paper pills ---------------- */

const buttonVariants = {
  /** terracotta two-tone, as "View all projects" / "Send it in" */
  primary: "bg-[linear-gradient(100deg,var(--d-accent)_50%,var(--d-accent-deep)_50.3%)] text-white shadow-[0_6px_12px_-4px_var(--d-shadow)] hover:-translate-y-0.5",
  /** paper cream with a terracotta outline */
  secondary: "bg-(color:--d-paper) text-(--d-ink) shadow-[inset_0_0_0_1.5px_var(--d-accent),0_3px_8px_-4px_var(--d-shadow)] hover:bg-(color:--d-paper-2)",
  /** whiteboard-marker green */
  success: "bg-[linear-gradient(100deg,#3e805f_50%,#346f52_50.3%)] text-white shadow-[0_6px_12px_-4px_rgba(30,70,45,0.45)] hover:-translate-y-0.5",
  /** brand red */
  danger: "bg-[linear-gradient(100deg,#e05a47_50%,#c7412f_50.3%)] text-white shadow-[0_6px_12px_-4px_rgba(150,40,25,0.45)] hover:-translate-y-0.5",
  ghost: "text-(--d-ink-2) hover:bg-(color:--d-hover) hover:text-(--d-ink)",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

/** Button styles, also used for links that look like buttons. */
export function buttonClasses(variant: ButtonVariant = "secondary", size: "sm" | "md" = "md", className?: string) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-inter font-bold whitespace-nowrap transition-[translate,background-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--d-accent) active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0",
    size === "sm" ? "h-8 px-3.5 text-[13px]" : "h-10 px-5 text-sm",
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

/* ---------------- rubber stamps (badges) ---------------- */

const stampTones = {
  green: "border-[#2f8a4f] text-[#2f8a4f] dark:border-[#6fc28d] dark:text-[#6fc28d]",
  amber: "border-[#e05a47] text-[#e05a47] dark:border-[#f08a78] dark:text-[#f08a78]",
  blue: "border-[#2b6391] text-[#2b6391] dark:border-[#8fb3d9] dark:text-[#8fb3d9]",
  gray: "border-(--d-ink-3) text-(--d-ink-2)",
  brass: "border-[#a8852f] text-[#a8852f] dark:border-[#c8a252] dark:text-[#c8a252]",
} as const;

/** A small rubber stamp: ACTIVE, PENDING, ADMIN… */
export function Badge({ tone = "gray", children, className }: { tone?: keyof typeof stampTones; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex rotate-[-3deg] items-center gap-1 rounded-[4px] border-2 px-1.5 py-[3px] font-inter text-[10px] leading-none font-extrabold tracking-[1.6px] whitespace-nowrap uppercase mix-blend-multiply dark:mix-blend-normal",
        stampTones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------- paper ---------------- */

/** A sheet of paper. `ledger` adds the red margin line down its left, `tape` a strip of tape on top. */
export function Card({ className, ledger, tape, children, ...props }: ComponentProps<"div"> & { ledger?: boolean; tape?: boolean }) {
  return (
    <div
      className={cn(
        "relative rounded-[3px] bg-(color:--d-paper) shadow-[0_10px_24px_-10px_var(--d-shadow),0_1px_2px_var(--d-shadow)]",
        ledger && "bg-[linear-gradient(90deg,transparent_22px,var(--d-margin)_22px,var(--d-margin)_23.5px,transparent_23.5px)] bg-(color:--d-paper)",
        className
      )}
      {...props}
    >
      {tape && <Tape />}
      {children}
    </div>
  );
}

export function Tape({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#fffaf0]/75 shadow-[0_1px_2px_rgba(64,41,20,0.15)] dark:bg-[#e9dcc0]/25", className)}
    />
  );
}

const avatarColors = [
  "from-[#f2ded7] to-[#e9c9b8] text-[#bc6544]",
  "from-[#dfeadb] to-[#c7dcc3] text-[#3e805f]",
  "from-[#dde7f3] to-[#c4d6ea] text-[#2b6391]",
  "from-[#f6e8c4] to-[#ecd49a] text-[#8a6a1c]",
  "from-[#ecdfee] to-[#dcc6e0] text-[#7a4a86]",
];

/** A paper cut-out photo: initials on a pastel card with a folded corner. */
export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  const color = avatarColors[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % avatarColors.length];
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-md border-2 border-white bg-linear-to-br font-instrument font-bold shadow-[0_2px_4px_rgba(64,41,20,0.2)] dark:border-[#3a353a]",
        size === "sm" ? "size-8 text-[13px]" : size === "lg" ? "size-12 text-lg" : "size-10 text-[15px]",
        color,
        className
      )}
    >
      {initials}
      <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 size-2.5 bg-[linear-gradient(225deg,var(--d-bg)_50%,#d9c1ad_50%)]" />
    </span>
  );
}

/** Eyebrow with the site's little paper plane, an Instrument headline and a serif intro. */
export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; icon?: IconName; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.08em] text-(--d-ink) uppercase">
            <Image src={paperPlaneAccent} alt="" width={24} height={24} unoptimized className="dark:brightness-150" />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-instrument text-[30px] leading-[1.1] font-bold tracking-[-0.5px] text-(--d-ink) sm:text-[38px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-[640px] font-serif-roman text-[18px] leading-[1.35] text-(--d-ink-2) sm:text-[19px]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- sticky-note stat ---------------- */

const noteTones = {
  yellow: { note: "bg-[#fbe9a6] text-[#4a3b17]", bar: "bg-[#b98b29]", tilt: "-1.4deg" },
  green: { note: "bg-[#d6ecd2] text-[#1f5a32]", bar: "bg-[#3e805f]", tilt: "1deg" },
  pink: { note: "bg-[#f9d6cc] text-[#8f2a1c]", bar: "bg-[#e05a47]", tilt: "-0.6deg" },
  blue: { note: "bg-[#d9e6f5] text-[#22466b]", bar: "bg-[#2b6391]", tilt: "1.5deg" },
} as const;

/** A sticky note taped to the wall: the number, a handwritten caption and a pencil-line share bar. */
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
  tone: keyof typeof noteTones;
  hint?: string;
  onClick?: () => void;
}) {
  const t = noteTones[tone];
  const share = value !== undefined && total ? Math.round((value / total) * 100) : null;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      style={{ ["--tilt" as string]: t.tilt, rotate: t.tilt }}
      className={cn(
        "group relative block px-4 pt-5 pb-4 text-left shadow-[0_10px_16px_-8px_rgba(64,41,20,0.45)] transition-[translate,rotate,box-shadow] duration-300 dark:brightness-[0.92]",
        t.note,
        onClick && "cursor-pointer hover:-translate-y-1 hover:rotate-0! hover:shadow-[0_16px_24px_-10px_rgba(64,41,20,0.5)]"
      )}
    >
      <Tape className="w-14" />
      <div className="flex items-start justify-between gap-2">
        <span className="font-instrument text-[38px] leading-none font-bold sm:text-[44px]">
          {value ?? <span className="inline-block h-9 w-10 animate-pulse rounded bg-black/10 align-middle" />}
        </span>
        <Icon name={icon} className="size-6 opacity-60 transition-transform duration-300 group-hover:rotate-[-10deg]" />
      </div>
      <span className="mt-1.5 block font-caveat text-[20px] leading-tight font-bold sm:text-[22px]">{label}</span>
      <div className="mt-2.5 h-[3px] rounded-full bg-black/10">
        <div className={cn("h-full rounded-full transition-[width] duration-700", t.bar)} style={{ width: `${share ?? 0}%` }} />
      </div>
      <span className="mt-1.5 block font-typewriter text-[10px] font-bold tracking-[1.2px] uppercase opacity-70">
        {hint ?? (share !== null ? `${share}% of everyone` : " ")}
      </span>
    </Tag>
  );
}

/* ---------------- confirm dialog: a taped-on letter-pad sheet ---------------- */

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

  const eyebrow = { danger: "Please confirm", warning: "Before you go", primary: "Please confirm" }[tone];
  const iconTone = { danger: "text-[#e05a47]", warning: "text-[#b98b29]", primary: "text-[#2b6391]" }[tone];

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
      className="m-auto w-[min(460px,calc(100vw-32px))] overflow-visible bg-transparent p-0 font-inter backdrop:bg-[#1c1a1d]/55 backdrop:backdrop-blur-[2px] open:animate-[dialog-in_0.25s_ease-out]"
    >
      {open && (
        <Card ledger tape className="rotate-[-0.6deg] pt-8 pr-6 pb-6 pl-11">
          <p className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[2px] text-(--d-ink-2) uppercase">
            <Icon name={icon} className={cn("size-4", iconTone)} />
            {eyebrow}
          </p>
          <h2 className="mt-2 font-instrument text-[26px] leading-tight font-bold text-(--d-ink)">{title}</h2>
          <div className="mt-2 font-serif-roman text-[18px] leading-snug text-(--d-ink-2)">{children}</div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button disabled={busy} onClick={onCancel} autoFocus>
              Cancel
            </Button>
            <Button variant={tone === "primary" ? "primary" : "danger"} disabled={busy} onClick={onConfirm} className="min-w-[120px]">
              {busy ? <Spinner /> : confirmLabel}
            </Button>
          </div>
        </Card>
      )}
    </dialog>
  );
}

/* ---------------- form pieces ---------------- */

/** Boxed paper input used across forms. */
export const inputClass =
  "w-full rounded-md border border-(--d-line) bg-(color:--d-paper-2) px-3 text-[15px] text-(--d-ink) outline-none transition-[border-color,box-shadow] placeholder:text-(--d-ink-3) focus:border-(--d-accent) focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--d-accent)_18%,transparent)] disabled:opacity-60 aria-invalid:border-[#e05a47]";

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
        <label htmlFor={htmlFor} className="font-typewriter text-[11px] font-bold tracking-[1.4px] text-(--d-ink-2) uppercase">
          {label}
        </label>
        {counter && (
          <span className={cn("font-typewriter text-[11px] font-bold tabular-nums", over ? "text-[#e05a47]" : good ? "text-[#3e805f] dark:text-[#6fc28d]" : "text-(--d-ink-3)")}>
            {counter.value}/{counter.ideal ?? counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#c7412f] dark:text-[#f08a78]">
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
  const on = { green: "bg-[#3e805f]", brass: "bg-[#b98b29]", accent: "bg-(color:--d-accent)" }[tone];
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.2)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--d-accent) disabled:cursor-not-allowed disabled:opacity-50",
        checked ? on : "bg-(color:--d-chip)"
      )}
    >
      <span className={cn("size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200", checked && "translate-x-5")} />
    </button>
  );
  if (!description) return control;
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-(--d-ink)">{label}</span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-(--d-ink-3)">{description}</span>
      </span>
      {control}
    </div>
  );
}

/** A paper panel with a typewriter eyebrow and a title row. */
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
      <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-(--d-line) px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(color:--d-chip) text-(--d-accent)">
              <Icon name={icon} className="size-4" />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="font-typewriter text-[10px] font-bold tracking-[1.6px] text-(--d-ink-3) uppercase">{eyebrow}</p>}
            <h2 className="truncate font-instrument text-[18px] leading-tight font-bold text-(--d-ink)">{title}</h2>
          </div>
        </div>
        {actions}
      </div>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

/* ---------------- toast: a sticky note in the corner ---------------- */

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
  return (
    <div
      key={toast.id}
      role={toast.tone === "error" ? "alert" : "status"}
      className={cn(
        "fixed right-4 bottom-4 z-[60] max-w-[min(380px,calc(100vw-32px))] rotate-[-1deg] px-4 pt-4 pb-3 font-caveat text-[21px] leading-tight font-bold shadow-[0_12px_20px_-8px_rgba(64,41,20,0.5)] animate-[toast-in_0.3s_ease-out] max-lg:bottom-24",
        toast.tone === "success" ? "bg-[#d6ecd2] text-[#1f5a32]" : "bg-[#f9d6cc] text-[#8f2a1c]"
      )}
    >
      <Tape className="w-14" />
      {toast.text}
    </div>
  );
}
