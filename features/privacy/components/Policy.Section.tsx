import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";
import { LAST_UPDATED, policySections } from "../constants/privacy.constants";
import { PolicyBlock } from "./Policy.Blocks";
import PolicyContents from "./Policy.Contents";
import PolicyMotion from "./Policy.Motion";

/** Each sheet's tilt on the wall and its tape's, in turn. */
const TILT = [-0.5, 0.4, -0.3, 0.55, -0.45, 0.3];
const TAPE = [-4, 3, -2, 5, -3, 2];

/**
 * 02 · The policy itself: the contents on an index card (sticky beside the
 * sheets from lg) and the policy on numbered sheets of hole-punched, ruled
 * file paper, one per section, taped to the wall. Hovering a sheet (desktop +
 * mouse) straightens it and lifts it off the wall. See Policy.Motion for the
 * scroll motion.
 */
function PolicySection() {
  const items = policySections.map(({ id, short }) => ({ id, short }));
  const total = policySections.length;

  return (
    <PolicyMotion id="policy" aria-label="Privacy policy" className="relative scroll-mt-[90px] overflow-x-clip bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className="relative grid gap-10 pt-16 pb-24 sm:pt-20 lg:grid-cols-[calc(280px*var(--hs))_minmax(0,1fr)] lg:gap-[calc(48px*var(--hs))] lg:pt-24 lg:pb-32 xl:grid-cols-[calc(300px*var(--hs))_minmax(0,1fr)] xl:gap-[calc(72px*var(--hs))]">
        <PolicyContents items={items} />

        <div id="policy-sheets" className="grid gap-10 sm:gap-12">
          {policySections.map((section, i) => (
            <article
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              data-pv-sheet-card
              className="group/sheet relative scroll-mt-[110px]"
            >
              <div
                data-pv-paper
                className={cn(
                  "relative rounded-[4px] bg-index-card px-5 pt-10 pb-9 shadow-[0_12px_28px_rgb(61_41_20/0.12)] [rotate:var(--r)] sm:pr-10 sm:pl-[76px] sm:pb-11 lg:pr-12",
                  "transition-[rotate,translate,box-shadow] duration-700 ease-[cubic-bezier(.3,1.5,.45,1)] lg:pointer-fine:group-hover/sheet:-translate-y-1 lg:pointer-fine:group-hover/sheet:shadow-[0_26px_44px_rgb(61_41_20/0.17)] lg:pointer-fine:group-hover/sheet:[rotate:0deg]",
                  // the faint ruling of file paper
                  "bg-[repeating-linear-gradient(180deg,transparent_0_31px,rgb(48_67_92/0.055)_31px_32px)] bg-[position:0_70px]",
                )}
                style={{ "--r": `${TILT[i % TILT.length]}deg` } as CSSProperties}
              >
                {/* the red margin line and the binder holes (sm+) */}
                <span aria-hidden="true" className="absolute inset-y-0 left-[52px] w-px bg-[rgb(229_57_38/0.28)] max-sm:hidden" />
                {["top-[56px]", "bottom-[56px]"].map((pos) => (
                  <span key={pos} aria-hidden="true" className={cn("absolute left-[18px] size-[15px] rounded-full bg-[#e6dccb] shadow-[inset_0_2px_3px_rgb(61_41_20/0.3)] max-sm:hidden", pos)} />
                ))}

                {/* tape across the top */}
                <span
                  aria-hidden="true"
                  data-pv-tape
                  className="absolute -top-2.5 left-[calc(50%-46px)] block h-5 w-[92px] bg-tape shadow-[0_1px_3px_rgb(61_41_20/0.1)]"
                  style={{ rotate: `${TAPE[i % TAPE.length]}deg` }}
                />

                <header className="flex items-start justify-between gap-4">
                  <p data-pv-label className="font-inter text-[11px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">
                    § {String(i + 1).padStart(2, "0")} · {section.short}
                  </p>
                  <p aria-hidden="true" className="shrink-0 font-inter text-[11px] font-bold tracking-[1px] text-[#a99d90] tabular-nums">
                    {i + 1} / {total}
                  </p>
                </header>
                <h2 id={`${section.id}-title`} data-pv-heading className="mt-3 text-[27px] leading-[1.18] font-bold tracking-[-0.4px] text-ink-soft sm:text-[32px] lg:text-[34px]">
                  {section.title}
                </h2>
                <span aria-hidden="true" data-pv-rule className="mt-5 mb-6 block h-[3px] w-16 origin-left rounded-full bg-brand-red/80" />

                <div>
                  {section.blocks.map((block, b) => (
                    <PolicyBlock key={b} block={block} />
                  ))}
                </div>

                {/* the last sheet is signed off */}
                {i === total - 1 && (
                  <div data-pv-block className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-dashed border-[#e2d3bb] pt-6">
                    <div>
                      <p className="font-inter text-[11px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">Issued by</p>
                      <p className="mt-1 text-lg font-bold text-ink-warm">Creative Thinks Media Private Limited</p>
                      <p className="mt-0.5 font-inter text-[13px] font-medium text-stone">
                        Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>
                      </p>
                    </div>
                    <span
                      data-pv-seal
                      aria-hidden="true"
                      className="grid size-[92px] place-items-center rounded-full border-[3px] border-double border-marker-navy text-center font-inter text-[10px] leading-[1.25] font-black tracking-[1.2px] text-marker-navy uppercase opacity-80 mix-blend-multiply [rotate:-10deg]"
                    >
                      CTM
                      <br />
                      On
                      <br />
                      File
                    </span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </PolicyMotion>
  );
}

export default PolicySection;
