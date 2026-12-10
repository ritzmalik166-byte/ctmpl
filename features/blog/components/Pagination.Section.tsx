import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { pagination } from "../constants/blog.constants";

const TILE =
  "grid size-[52px] place-items-center rounded-[8px] text-lg leading-[22px] font-bold shadow-[0_4px_10px_rgb(61_41_20/0.1)] transition-[translate] hover:-translate-y-0.5";

/**
 * 04 · Pagination (Figma 316:1560): paper tiles, each a little askew: back,
 * the pages (the current one in terracotta) and forward.
 */
function PaginationSection() {
  const { current, pages, tilts } = pagination;
  const items = [
    { label: "←", page: current - 1, aria: "Newer notes" },
    ...pages.map((label) => ({ label, page: Number(label), aria: label === "…" ? undefined : `Page ${label}` })),
    { label: "→", page: current + 1, aria: "Older notes" },
  ];

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className={`${DESKTOP_FIT} relative py-16 lg:h-[200px] lg:py-0 lg:pt-[70px]`}>
        <nav aria-label="Pages">
          <ul className="flex flex-wrap justify-center gap-3">
            {items.map((item, index) => {
              const rotate = { rotate: `${tilts[index % tilts.length]}deg` };
              const isCurrent = item.page === current && item.label !== "←" && item.label !== "→";
              if (Number.isNaN(item.page) || item.page < 1) {
                return (
                  <li key={index} aria-hidden={item.label === "…" || undefined} className={cn(TILE, "bg-index-card text-ink-warm hover:translate-y-0")} style={rotate}>
                    {item.label}
                  </li>
                );
              }
              return (
                <li key={index} style={rotate}>
                  <a
                    href={`?page=${item.page}`}
                    aria-label={item.aria}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(TILE, isCurrent ? "bg-terracotta-deep text-white" : "bg-index-card text-ink-warm")}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </Container>
    </section>
  );
}

export default PaginationSection;
