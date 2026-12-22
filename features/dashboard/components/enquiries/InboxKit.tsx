"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Badge, Button, Icon, Notice, Spinner, inputClass, tabClass, tabCountClass, tabListClass } from "../ui";

/*
 * Shared pieces of the two inboxes (Contact enquiries, Career applications):
 * status tabs, the search field, paging, the detail sheet and the
 * admin's note. Same look as User management.
 */

export const dateTimeFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" });

/** "5 min ago", "3 h ago", "Yesterday", "12 Dec". */
export function timeAgo(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  if (hours < 48) return "Yesterday";
  return dateFmt.format(date);
}

export const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** Search typed in, settled after 300ms. */
export function useDebounced(value: string, onSettle: () => void) {
  const [settled, setSettled] = useState(value);
  const settle = useRef(onSettle);
  useEffect(() => {
    settle.current = onSettle;
  });
  useEffect(() => {
    const id = window.setTimeout(() => {
      setSettled(value);
      settle.current();
    }, 300);
    return () => window.clearTimeout(id);
  }, [value]);
  return settled;
}

/* ---------------- folder tabs ---------------- */

export type TabDef<K extends string> = { key: K; label: string; tab: string; alert?: boolean };

export function FolderTabs<K extends string>({ tabs, value, counts, onChange, label }: { tabs: TabDef<K>[]; value: K; counts?: Partial<Record<K, number>>; onChange: (k: K) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className={tabListClass}>
      {tabs.map((tab) => {
        const selected = value === tab.key;
        const count = counts?.[tab.key];
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.key)}
            className={tabClass(selected)}
          >
            {tab.label}
            {count !== undefined && (
              <span className={tabCountClass(selected, tab.alert && count > 0)}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- search + chips ---------------- */

export function SearchLine({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={cn("relative flex w-full items-end", className)}>
      <span className="sr-only">{placeholder}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--d-ink-3)" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(inputClass, "h-10 pl-9 text-[14px]")}
      />
    </label>
  );
}

/** A row of small paper chips to narrow the list (e.g. by form or position). */
export function ChipRow<K extends string>({ options, value, onChange, label }: { options: { key: K; label: string; count?: number }[]; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.key)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition",
              on ? "bg-(color:--d-ink) text-(--d-paper) shadow-[0_1px_2px_rgba(16,24,40,0.1)]" : "border border-(--d-line) bg-(color:--d-paper) text-(--d-ink-2) hover:border-(--d-line-strong) hover:text-(--d-ink)"
            )}
          >
            {o.label}
            {o.count !== undefined && <span className={cn("text-[11px] tabular-nums", on ? "opacity-70" : "text-(--d-ink-3)")}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- list states ---------------- */

export function SkeletonList() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-(--d-rule) py-4 pr-5 pl-5">
          <span className="size-10 animate-pulse rounded-md bg-(color:--d-chip)" />
          <div className="flex-1 space-y-2">
            <span className="block h-3 w-40 max-w-full animate-pulse rounded bg-(color:--d-chip)" />
            <span className="block h-3 w-64 max-w-full animate-pulse rounded bg-(color:--d-chip)" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListMessage({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <Notice title={title} text={text} action={action} />;
}

export function Pager({ pagination, loading, onPage }: { pagination: { page: number; limit: number; total: number; pages: number }; loading: boolean; onPage: (p: number) => void }) {
  if (pagination.total === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--d-line) py-3 pr-4 pl-5">
      <p className="text-[11px] tracking-[0.05em] text-(--d-ink-2) uppercase">
        {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost" disabled={pagination.page <= 1 || loading} onClick={() => onPage(pagination.page - 1)} aria-label="Previous page">
          <Icon name="chevronLeft" className="size-4" />
          <span className="hidden sm:inline">Prev</span>
        </Button>
        <span className="text-[14px] font-medium whitespace-nowrap text-(--d-ink)">
          Page {pagination.page} of {pagination.pages}
        </span>
        <Button size="sm" variant="ghost" disabled={pagination.page >= pagination.pages || loading} onClick={() => onPage(pagination.page + 1)} aria-label="Next page">
          <span className="hidden sm:inline">Next</span>
          <Icon name="chevronRight" className="size-4" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------- detail sheet ---------------- */

/**
 * The open enquiry: a sheet of paper that slides in from the right (from the
 * bottom, full screen, on phones). A <dialog>, so focus stays inside and Esc
 * closes it.
 */
export function DetailSheet({ open, onClose, eyebrow, title, children, footer }: { open: boolean; onClose: () => void; eyebrow: string; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 font-inter backdrop:bg-[#0c111d]/50 backdrop:backdrop-blur-sm open:animate-[sheet-in_0.28s_ease-out] sm:w-[min(560px,calc(100vw-48px))]"
    >
      {open && (
        <div className="flex h-full flex-col border-l border-(--d-line) bg-(color:--d-paper) shadow-[-24px_0_48px_-12px_rgba(16,24,40,0.22)]">
          <div className="flex items-start justify-between gap-3 border-b border-(--d-line) pt-5 pr-4 pb-4 pl-5 sm:pr-5">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold tracking-[0.05em] text-(--d-ink-3) uppercase">{eyebrow}</p>
              <h2 className="mt-1 text-[20px] leading-tight font-semibold tracking-[-0.01em] break-words text-(--d-ink) sm:text-[24px]">{title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              autoFocus
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--d-ink-2) transition hover:bg-(color:--d-hover) hover:text-(--d-ink)"
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain pt-5 pr-4 pb-8 pl-5 sm:pr-6">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--d-line) bg-(color:--d-paper-2) py-3 pr-4 pl-5 sm:pr-5">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/** A label → value line in the sheet. */
export function Fact({ label, children, icon }: { label: string; children: ReactNode; icon?: Parameters<typeof Icon>[0]["name"] }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.05em] text-(--d-ink-3) uppercase">
        {icon && <Icon name={icon} className="size-3.5" />}
        {label}
      </p>
      <div className="mt-1 text-[15px] break-words text-(--d-ink)">{children}</div>
    </div>
  );
}

/** Where the sender is from and how they proved it, and the CRM copy (with a retry when it didn't go). */
export function SenderChecks({
  country,
  verifiedBy,
  crm,
  busy,
  onResend,
}: {
  country: string;
  verifiedBy: "sms" | "email" | null;
  crm: { status: "pending" | "sent" | "failed" | "skipped"; leadId: string | null; error: string | null; sentAt: string | null };
  busy: boolean;
  onResend?: () => void;
}) {
  const crmText = { sent: crm.leadId ? `In the CRM · ${crm.leadId}` : "In the CRM", failed: "Not in the CRM", pending: "Sending to the CRM…", skipped: "CRM not set up" }[crm.status];
  const crmTone = { sent: "green", failed: "amber", pending: "gray", skipped: "gray" } as const;
  return (
    <div className="grid gap-4 rounded-lg border border-(--d-line) bg-(color:--d-paper-2) p-4 sm:grid-cols-2">
      <Fact label="Country" icon="globe">
        {country || "—"}
      </Fact>
      <Fact label="Verified" icon="shield">
        {verifiedBy ? (
          <Badge tone="green">{verifiedBy === "sms" ? "Mobile, by SMS code" : "Email, by code"}</Badge>
        ) : (
          <span className="text-[14px] text-(--d-ink-3)">Not needed for this form</span>
        )}
      </Fact>
      <div className="sm:col-span-2">
        <Fact label="CRM" icon="server">
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone={crmTone[crm.status]}>{crmText}</Badge>
            {crm.sentAt && <span className="text-[12.5px] text-(--d-ink-3)">{dateTimeFmt.format(new Date(crm.sentAt))}</span>}
            {onResend && crm.status !== "sent" && (
              <Button size="sm" onClick={onResend} disabled={busy} className="min-w-[132px]">
                {busy ? <Spinner /> : (
                  <>
                    <Icon name="refresh" className="size-4" /> Send to CRM again
                  </>
                )}
              </Button>
            )}
          </span>
          {crm.status === "failed" && crm.error && <span className="mt-1.5 block text-[12.5px] leading-snug text-[#b42318] dark:text-[#f97066]">{crm.error}</span>}
        </Fact>
      </div>
    </div>
  );
}

/** Mail / call / WhatsApp buttons for a sender. */
export function ReachOut({ email, phone, subject }: { email?: string; phone?: string; subject: string }) {
  const digits = phone?.replace(/\D/g, "");
  return (
    <div className="flex flex-wrap gap-2">
      {email && (
        <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-(--d-line) bg-(color:--d-paper) px-3 text-[13px] font-medium text-(--d-ink) shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-(color:--d-paper-2)">
          <Icon name="mail" className="size-4" /> Email
        </a>
      )}
      {phone && (
        <a href={`tel:${phone}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-(--d-line) bg-(color:--d-paper) px-3 text-[13px] font-medium text-(--d-ink) shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-(color:--d-paper-2)">
          <Icon name="phone" className="size-4" /> Call
        </a>
      )}
      {digits && (
        <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-(--d-line) bg-(color:--d-paper) px-3 text-[13px] font-medium text-(--d-ink) shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-(color:--d-paper-2)">
          <Icon name="external" className="size-4" /> WhatsApp
        </a>
      )}
    </div>
  );
}

/** Status picker: one stamp-like pill per status. */
export function StatusPicker<S extends string>({ value, options, busy, onChange }: { value: S; options: { key: S; label: string; tone: string }[]; busy: boolean; onChange: (s: S) => void }) {
  return (
    <div role="radiogroup" aria-label="Status" className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={busy}
            onClick={() => !on && onChange(o.key)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 font-inter text-[13px] font-medium transition disabled:cursor-wait",
              on ? o.tone : "border-(--d-line) text-(--d-ink-3) hover:border-(--d-ink-3) hover:text-(--d-ink-2)"
            )}
          >
            {on && <Icon name="check" className="size-3.5" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** The admin's private note on an enquiry, saved on demand. */
export function NoteEditor({ initial, busy, onSave }: { initial: string; busy: boolean; onSave: (note: string) => void }) {
  const [note, setNote] = useState(initial);
  const changed = note.trim() !== initial.trim();
  return (
    <div>
      <label htmlFor="admin-note" className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.05em] text-(--d-ink-3) uppercase">
        <Icon name="note" className="size-3.5" /> Team note (only staff see this)
      </label>
      <textarea
        id="admin-note"
        rows={3}
        maxLength={2000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Called back, sent the rate card…"
        className={cn(inputClass, "mt-1.5 resize-y py-2 leading-snug")}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="tabular-nums text-[11px] text-(--d-ink-3) tabular-nums">{note.length}/2000</span>
        <Button size="sm" variant="primary" disabled={!changed || busy} onClick={() => onSave(note)} className="min-w-[96px]">
          {busy ? <Spinner /> : "Save note"}
        </Button>
      </div>
    </div>
  );
}

/** A tinted reading card for the sender's message. */
export function MessageNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-(--d-line) bg-(color:--d-paper-2) px-4 py-3.5">
      <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap text-(--d-ink)">{children}</p>
    </div>
  );
}
