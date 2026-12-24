"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { TocItem } from "../types";

/** "On this page": the story's headings, the one you're reading underlined in red. Opens and closes on phones. */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => el !== null);
    if (!heads.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setActive(seen.target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav aria-label="On this page" data-toc className="relative rounded-[10px] border-2 border-dashed border-[#dccdb4] bg-[#fffaf0]/80 px-5 py-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between font-typewriter text-[11px] font-bold tracking-[1.5px] text-stone uppercase sm:cursor-default"
      >
        On this page · {items.length} parts
        <span aria-hidden="true" className={cn("text-base transition-transform sm:hidden", open && "rotate-180")}>
          ▾
        </span>
      </button>
      <ol className={cn("mt-3 space-y-1.5", !open && "max-sm:hidden")}>
        {items.map((item, i) => (
          <li key={item.id} className={item.level === 3 ? "pl-5" : ""}>
            <a
              href={`#${item.id}`} title={item.text}
              onClick={() => setOpen(false)}
              className={cn(
                "group/toc flex gap-2.5 font-inter text-[14.5px] leading-[21px] text-stone transition-colors hover:text-ink-warm",
                active === item.id && "font-semibold text-ink-warm",
              )}
            >
              {item.level === 2 && <span className="w-5 shrink-0 font-typewriter text-[12px] leading-[21px] text-brand-red">{String(items.filter((t, j) => t.level === 2 && j <= i).length).padStart(2, "0")}</span>}
              <span className={cn("bg-[linear-gradient(#e53926,#e53926)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover/toc:bg-[length:100%_2px]", active === item.id && "bg-[length:100%_2px]")}>{item.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
