"use client";

import type { ReactNode } from "react";
import type { VisitKind } from "@/lib/visits/shared";
import type { Visitor, VisitRow } from "@/lib/visits/types";
import { cn } from "@/lib/utils/cn";
import { duration, pageName } from "../../lib/analytics";
import { Card, Icon, Notice, type IconName } from "../ui";

export const visitorName = (v: Visitor) => v.name ?? `Visitor ${v.id.slice(0, 5).toUpperCase()}`;

export const KINDS: Record<VisitKind, { icon: IconName; label: string; color?: string }> = {
  page: { icon: "fileText", label: "Opened" },
  call: { icon: "phone", label: "Clicked call", color: "var(--d-call)" },
  whatsapp: { icon: "message", label: "Clicked WhatsApp", color: "var(--d-whatsapp)" },
  email: { icon: "mail", label: "Clicked email" },
  link: { icon: "external", label: "Went to" },
  click: { icon: "cursor", label: "Clicked" },
  form: { icon: "inbox", label: "Sent the form" },
};

export function KindIcon({ kind, className }: { kind: VisitKind; className?: string }) {
  const { icon, color } = KINDS[kind];
  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", color ? "text-white" : "bg-(color:--d-chip) text-(--d-ink-2)", className)} style={color ? { background: color } : undefined}>
      <Icon name={icon} className="size-4" />
    </span>
  );
}

/** "2 calls", "1 WhatsApp": only the ones that happened. */
export function ContactCounts({ calls, whatsapps, forms = 0 }: { calls: number; whatsapps: number; forms?: number }) {
  const items = [
    { n: calls, kind: "call" as const, text: calls === 1 ? "call" : "calls" },
    { n: whatsapps, kind: "whatsapp" as const, text: "WhatsApp" },
    { n: forms, kind: "form" as const, text: forms === 1 ? "form" : "forms" },
  ].filter((x) => x.n > 0);
  if (!items.length) return <span className="text-[13px] text-(--d-ink-3)">—</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {items.map((x) => (
        <span key={x.kind} className="inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap text-(--d-ink)">
          <span className="size-2 rounded-full" style={{ background: KINDS[x.kind].color ?? "var(--d-accent)" }} />
          {x.n} {x.text}
        </span>
      ))}
    </span>
  );
}

export const visitFacts = (v: Pick<VisitRow, "source" | "device" | "place">) => [v.source, v.device && v.device[0].toUpperCase() + v.device.slice(1), v.place].filter(Boolean).join(" · ");

export function PagePath({ path }: { path: string }) {
  return (
    <span title={path} className="block truncate">
      {pageName(path)}
    </span>
  );
}

export const visitSpan = (v: VisitRow) => `${v.pages} ${v.pages === 1 ? "page" : "pages"} · ${duration(v.activeMs)}`;

/** A titled card holding a short ranked list, each row with a share bar. */
export function RankCard({ title, note, rows, empty, className }: { className?: string; title: string; note?: string; rows: { key: string; name: ReactNode; value: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Card className={cn("p-5", className)}>
      <h2 className="text-[15px] font-semibold text-(--d-ink)">{title}</h2>
      {note && <p className="mt-0.5 text-[13px] text-(--d-ink-3)">{note}</p>}
      {rows.length === 0 && <p className="py-6 text-[13.5px] text-(--d-ink-3)">{empty}</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.key}>
            <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
              <span className="min-w-0 truncate text-(--d-ink)">{r.name}</span>
              <span className="font-semibold text-(--d-ink) tabular-nums">{r.value.toLocaleString("en-IN")}</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-(color:--d-chip)">
              <div className="h-full rounded-full bg-(color:--d-visits)" style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Notice
      tone="error"
      title="Couldn't load this"
      text={message}
      action={
        <button type="button" onClick={onRetry} className="cursor-pointer text-[14px] font-semibold text-(--d-accent)">
          Try again
        </button>
      }
    />
  );
}
