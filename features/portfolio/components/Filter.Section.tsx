import type { CSSProperties } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall } from "@/features/about/components/Paper";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { portfolioFilter } from "../constants/portfolio.constants";

/**
 * 02 · Filter (Figma 316:213): a tab per drawer on the left (the first one,
 * "All work", inked dark), and a hand-written note on the right.
 */
function FilterSection() {
  const { tabs, note } = portfolioFilter;

  return (
    <section id="all-work" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-6 py-12 lg:h-[170px] lg:flex-row lg:items-start lg:justify-between lg:gap-10 lg:py-0 lg:pt-16`}>
        <nav aria-label="Portfolio drawers" className="shrink-0">
          <ul className="flex flex-wrap gap-3">
            {tabs.map((tab, index) => (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={index === 0 ? "true" : undefined}
                  className={cn(
                    "flex h-11 w-(--w) items-center justify-center rounded-full font-inter text-sm leading-[17px] font-bold shadow-[0_3px_8px_rgb(61_41_20/0.08)] transition-colors",
                    index === 0 ? "bg-ink text-white" : "border border-[#e2d6c3] bg-index-card text-ink hover:bg-white",
                  )}
                  style={{ "--w": `${tab.width}px` } as CSSProperties}
                >
                  {tab.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className={`${HANDWRITING} text-xl leading-[30.2px] font-bold text-marker-navy lg:mt-3 lg:text-right lg:text-2xl lg:whitespace-nowrap`}>{note}</p>
      </Container>
    </section>
  );
}

export default FilterSection;
