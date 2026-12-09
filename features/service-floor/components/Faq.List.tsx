"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { FaqProps } from "../types";

/**
 * The FAQ's paper strips (Figma 314:2379…): number, question and a round
 * toggle; one answer open at a time (the first, to begin with). An open strip
 * is index-card white with a terracotta "–"; closed ones are cream with "+".
 */
function FaqList({ items, className }: { items: FaqProps["items"]; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <ul className={cn("flex flex-col gap-3.5", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;

        return (
          <li
            key={item.question}
            className={cn("rounded-[6px] drop-shadow-note transition-colors duration-200", isOpen ? "bg-index-card" : "bg-[#fbf7ee]")}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full cursor-pointer items-start pt-5 pr-4 pb-4 pl-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue sm:pr-[22px] sm:pl-[26px]"
              >
                <span className="w-8 shrink-0 pt-1 font-typewriter text-sm leading-[15.7px] font-bold text-terracotta-deep sm:w-10">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 text-lg leading-[24px] font-bold text-ink-warm sm:text-xl sm:leading-[26px]">{item.question}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "-mb-0.5 ml-4 flex size-7 shrink-0 items-center justify-center rounded-full font-inter text-lg leading-[22px] font-bold transition-colors duration-200 sm:ml-[42px]",
                    isOpen ? "bg-terracotta-deep text-white" : "bg-[#efe4d3] text-ink-warm",
                  )}
                >
                  {isOpen ? "–" : "+"}
                </span>
              </button>
            </h3>

            {/* grid rows 0fr ↔ 1fr animates the answer's height */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="pr-4 pb-5 pl-12 font-inter text-[15.5px] leading-6 text-stone sm:pr-[52px] sm:pl-[66px]">{item.answer}</p>
              </div>
            </div>
            <div aria-hidden="true" className="h-1" />
          </li>
        );
      })}
    </ul>
  );
}

export default FaqList;
