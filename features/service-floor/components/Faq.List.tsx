"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils/cn";
import { inkIn } from "../animations/Faq.Reveal";
import type { FaqProps } from "../types";

/**
 * The FAQ's paper strips (Figma 314:2379…): number, question and a round
 * toggle; one answer open at a time (the first, to begin with). An open strip
 * is index-card white with a terracotta "–"; closed ones are cream with "+".
 *
 * Opening a question: its strip is tugged out a little and springs back, the
 * toggle spins over with a bounce and the answer is inked in word by word.
 * Closing one spins its toggle back. (The entrance is in Faq.Reveal.)
 */
function FaqList({ items, className }: { items: FaqProps["items"]; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const previous = useRef<number | null>(open);

  useGSAP(
    () => {
      const was = previous.current;
      previous.current = open;
      const list = listRef.current;
      if (!list || was === open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const strips = list.querySelectorAll<HTMLElement>('[data-faq="strip"]');

      if (was !== null) {
        const toggle = strips[was]?.querySelector('[data-faq="toggle"]');
        if (toggle) gsap.fromTo(toggle, { rotation: 180 }, { rotation: 0, duration: 0.6, ease: "back.out(2)", clearProps: "transform" });
      }
      if (open === null) return;
      const strip = strips[open];
      if (!strip) return;
      const toggle = strip.querySelector('[data-faq="toggle"]');
      const answer = strip.querySelector<HTMLElement>('[data-faq="answer"]');
      gsap.fromTo(strip, { x: 0 }, { keyframes: { x: [12, -3, 0] }, duration: 0.6, ease: "power2.out", clearProps: "transform" });
      if (toggle) {
        gsap.fromTo(
          toggle,
          { rotation: -180, scale: 1.35 },
          { rotation: 0, scale: 1, duration: 0.8, ease: "elastic.out(1.1, 0.45)", clearProps: "transform" },
        );
      }
      if (answer) inkIn(answer).delay(0.08);
    },
    { dependencies: [open], scope: listRef },
  );

  return (
    <ul ref={listRef} data-faq="list" className={cn("flex flex-col gap-3.5", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;

        return (
          <li
            key={item.question}
            data-faq="strip"
            className={cn(
              "rounded-[6px] drop-shadow-note transition-[background-color,translate] duration-300 ease-out hover:translate-x-1.5",
              isOpen ? "bg-index-card" : "bg-[#fbf7ee]",
            )}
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
                <span data-faq="number" className="w-8 shrink-0 pt-1 font-typewriter text-sm leading-[15.7px] font-bold text-terracotta-deep sm:w-10">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span data-faq="question" className="flex-1 text-lg leading-[24px] font-bold text-ink-warm sm:text-xl sm:leading-[26px]">{item.question}</span>
                <span
                  data-faq="toggle"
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
                <p data-faq="answer" className="pr-4 pb-5 pl-12 font-inter text-[15.5px] leading-6 text-stone sm:pr-[52px] sm:pl-[66px]">{item.answer}</p>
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
