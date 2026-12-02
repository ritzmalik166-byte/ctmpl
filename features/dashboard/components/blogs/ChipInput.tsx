"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Icon } from "../ui";

/** Type and press Enter or comma to add; paste a comma list; Backspace removes the last chip. */
export function ChipInput({
  id,
  values,
  onChange,
  placeholder,
  max = 30,
  maxLength = 60,
  invalid,
  tone = "accent",
}: {
  id?: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  max?: number;
  maxLength?: number;
  invalid?: boolean;
  tone?: "accent" | "blue";
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((v) => v.trim().slice(0, maxLength))
      .filter(Boolean);
    if (!incoming.length) return;
    const seen = new Set(values.map((v) => v.toLowerCase()));
    const next = [...values];
    for (const item of incoming) {
      if (next.length >= max) break;
      if (!seen.has(item.toLowerCase())) {
        seen.add(item.toLowerCase());
        next.push(item);
      }
    }
    onChange(next);
    setDraft("");
  };

  const chip =
    tone === "blue"
      ? "bg-[#d9e6f5] text-[#22466b] dark:bg-[#2b6391]/30 dark:text-[#bcd3ec]"
      : "bg-[color-mix(in_srgb,var(--d-accent)_14%,transparent)] text-(--d-accent-deep) dark:text-(--d-accent)";

  return (
    <div
      className={cn(
        "flex min-h-11 flex-wrap items-center gap-1.5 rounded-md border bg-(color:--d-paper-2) px-2 py-1.5 transition-[border-color,box-shadow] focus-within:border-(--d-accent) focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--d-accent)_18%,transparent)]",
        invalid ? "border-[#e05a47]" : "border-(--d-line)"
      )}
    >
      {values.map((value, i) => (
        <span key={value} className={cn("inline-flex max-w-full items-center gap-1 rounded-full py-1 pr-1 pl-2.5 text-[13px] font-semibold", chip)}>
          <span className="truncate">{value}</span>
          <button
            type="button"
            aria-label={`Remove ${value}`}
            onClick={() => onChange(values.filter((_, j) => j !== i))}
            className="flex size-5 cursor-pointer items-center justify-center rounded-full opacity-70 hover:bg-black/10 hover:opacity-100"
          >
            <Icon name="close" className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => {
          const v = e.target.value;
          if (v.includes(",")) add(v);
          else setDraft(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => add(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (text.includes(",")) {
            e.preventDefault();
            add(text);
          }
        }}
        disabled={values.length >= max}
        placeholder={values.length >= max ? `Max ${max}` : values.length ? "Add more…" : placeholder}
        className="h-8 min-w-[120px] flex-1 bg-transparent px-1 text-[14px] text-(--d-ink) outline-none placeholder:text-(--d-ink-3)"
      />
    </div>
  );
}
