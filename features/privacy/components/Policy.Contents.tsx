"use client";

import { useRef, useState, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToRange } from "@/lib/scroll/smoothScroll";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Item = { id: string; short: string };

/** Room left for the fixed site header when jumping to a sheet. */
const HEADER_SPACE = 110;

/**
 * The policy's contents, as an index card.
 *
 * - lg+: sticky beside the sheets. The sheet you're reading is ticked off
 *   with a highlighter, and a pencil line down the card's margin fills as
 *   you read (both follow the scroll).
 * - Below lg: a folded card above the sheets (tap to open), and while you
 *   read, a small paper tab at the foot of the screen shows where you are
 *   and how far through you are; tap it to open the contents.
 *
 * Every entry glides to its sheet (through the smooth scroller).
 */
function PolicyContents({ items }: { items: readonly Item[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState(false);

  useGSAP(
    () => {
      const root = ref.current;
      const sheets = document.getElementById("policy-sheets");
      if (!root || !sheets) return;

      // which sheet is being read: the one crossing the upper middle of the screen
      items.forEach((item, i) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });

      // how far through: the pencil line (desktop) and the tab's bar (phones)
      const setProgress = gsap.quickSetter(root, "--p");
      ScrollTrigger.create({
        trigger: sheets,
        start: "top 60%",
        end: "bottom 80%",
        onUpdate: (self) => setProgress(self.progress.toFixed(4)),
        onToggle: (self) => setReading(self.isActive),
      });
    },
    { scope: ref, dependencies: [items] },
  );

  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToRange(top, top + window.innerHeight * 4, HEADER_SPACE);
    history.replaceState(null, "", `#${id}`);
    if (detailsRef.current) detailsRef.current.open = false;
  };

  const openContents = () => {
    const d = detailsRef.current;
    if (!d) return;
    d.open = true;
    const top = d.getBoundingClientRect().top + window.scrollY;
    scrollToRange(top, top + window.innerHeight * 4, HEADER_SPACE);
  };

  const list = (compact: boolean) => (
    <ol className={cn("relative grid", compact ? "gap-0.5" : "gap-1")}>
      {items.map((item, i) => {
        const on = i === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`} title={item.short}
              onClick={(e) => jump(e, item.id)}
              aria-current={on ? "location" : undefined}
              className={cn(
                "group/toc flex items-baseline gap-3 rounded-[4px] py-1.5 pr-2 pl-1.5 font-inter text-[14px] leading-[1.35] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-royal-blue",
                on ? "text-ink-warm" : "text-[#7a716a] pointer-fine:hover:text-ink-warm",
              )}
            >
              <span className={cn("w-5 shrink-0 text-[11px] font-bold tracking-[0.6px] tabular-nums", on ? "text-brand-red" : "text-terracotta-deep/70")}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={cn(
                  "bg-[linear-gradient(transparent_55%,rgb(251_231_161/0.95)_55%,rgb(251_231_161/0.95)_95%,transparent_95%)] bg-no-repeat transition-[background-size,translate] duration-500 ease-out",
                  on ? "bg-[length:100%_100%]" : "bg-[length:0%_100%] pointer-fine:group-hover/toc:translate-x-1",
                )}
              >
                {item.short}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div ref={ref} className="[--p:0] lg:sticky lg:top-[110px] lg:z-10 lg:self-start">
      {/* lg+: the index card, sticky beside the sheets */}
      <nav aria-label="Policy contents" data-pv-toc className="relative rounded-[4px] bg-index-card py-6 pr-4 pl-7 shadow-[0_12px_26px_rgb(61_41_20/0.13)] max-lg:hidden">
        <span aria-hidden="true" className="absolute -top-2.5 left-[calc(50%-42px)] block h-5 w-[84px] rotate-[-3deg] bg-tape shadow-[0_1px_3px_rgb(61_41_20/0.1)]" />
        {/* the pencil line down the margin: fills as you read */}
        <span aria-hidden="true" className="absolute top-6 bottom-6 left-3 w-[3px] rounded-full bg-[#ece2d1]">
          <span className="absolute inset-x-0 top-0 h-full origin-top rounded-full bg-marker-navy [scale:1_var(--p)]" />
          <span className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-marker-navy bg-index-card [top:calc(var(--p)*100%)]" />
        </span>
        <p className="font-inter text-[11px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">In this file</p>
        <p className="mt-1 mb-4 text-[22px] leading-[1.2] font-bold text-ink-warm">Contents</p>
        {list(false)}
      </nav>

      {/* below lg: a folded card above the sheets */}
      <details ref={detailsRef} className="group/details relative rounded-[4px] bg-index-card shadow-[0_10px_22px_rgb(61_41_20/0.12)] lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-inter text-[11px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">In this file · {items.length} sections</span>
            <span className="mt-0.5 block text-[20px] font-bold text-ink-warm">Contents</span>
          </span>
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-note-yellow text-lg font-bold text-ink-warm transition-transform duration-300 group-open/details:rotate-45">
            +
          </span>
        </summary>
        <div className="border-t border-dashed border-[#e2d3bb] px-3 pt-2 pb-4">{list(true)}</div>
      </details>

      {/* below lg, while reading: where you are, at the foot of the screen */}
      <button
        type="button"
        onClick={openContents}
        aria-label={`Section ${active + 1} of ${items.length}: ${items[active]?.short}. Open the contents`}
        className={cn(
          "fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 overflow-hidden rounded-full bg-[#2e2420] py-2.5 pr-5 pl-3 text-left text-paper-cream shadow-[0_10px_24px_rgb(46_36_32/0.35)] transition-[opacity,translate] duration-500 lg:hidden",
          reading ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[160%] opacity-0",
        )}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-note-yellow font-inter text-[12px] font-bold text-ink-warm tabular-nums">
          {String(active + 1).padStart(2, "0")}
        </span>
        <span className="truncate font-inter text-[14px] font-semibold">{items[active]?.short}</span>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand-red [scale:var(--p)_1]" />
      </button>
    </div>
  );
}

export default PolicyContents;
