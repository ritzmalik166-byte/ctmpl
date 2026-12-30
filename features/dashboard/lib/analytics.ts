"use client";

import { useCallback, useEffect, useState } from "react";
import { call, type ApiFailure } from "./request";

/** Date ranges, wording and loading for the analytics page. Every day is a day in India. */

export type Range = { from: string; to: string };
export type RangeMode = "day" | "7d" | "30d" | "month" | "custom";

const DAY_MS = 24 * 60 * 60 * 1000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const todayInIndia = () => iso(Date.now() + 5.5 * 60 * 60 * 1000);
export const addDays = (day: string, n: number) => iso(Date.parse(day) + n * DAY_MS);
export const daysIn = ({ from, to }: Range) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1;

/** "2026-12" → its first and last day (never past today). */
export function monthRange(month: string, today: string): Range {
  const [y, m] = month.split("-").map(Number);
  const last = iso(Date.UTC(y, m, 0));
  return { from: `${month}-01`, to: last < today ? last : today };
}

const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
/** This month and the 12 before it: as far back as visits are kept. */
export function recentMonths(today: string) {
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: 13 }, (_, i) => {
    const first = Date.UTC(y, m - 1 - i, 1);
    return { value: iso(first).slice(0, 7), label: monthName.format(first) };
  });
}

const dayName = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const rangeLabel = ({ from, to }: Range) => (from === to ? dayName.format(Date.parse(from)) : `${dayName.format(Date.parse(from))} – ${dayName.format(Date.parse(to))}`);

export const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
export const clock = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" });

/** 45s, 3m 20s, 1h 05m */
export function duration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
}

/** "/services/ai-services" → "Services › Ai services"; "/" → "Home". */
export function pageName(path: string): string {
  if (path === "/") return "Home";
  return path
    .split("/")
    .filter(Boolean)
    .map((part) => {
      const words = part.replace(/-/g, " ");
      return words[0].toUpperCase() + words.slice(1);
    })
    .join(" › ");
}

/** Loads `url`; keeps showing the last answer while the next one is on its way. */
export function useReport<T extends object>(url: string | null) {
  const [state, setState] = useState<{ url: string; data?: T; error?: ApiFailure }>();
  const [round, setRound] = useState(0);
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    if (!url) return;
    let current = true;
    void call<T>(url).then((r) => {
      if (!current) return;
      setReloading(false);
      setState((last) => (r.ok ? { url, data: r } : { url, data: last?.data, error: r }));
    });
    return () => {
      current = false;
    };
  }, [url, round]);
  const reload = useCallback(() => {
    setReloading(true);
    setRound((n) => n + 1);
  }, []);
  return { data: state?.data, error: state?.url === url ? state?.error : undefined, loading: reloading || state?.url !== url, reload };
}
