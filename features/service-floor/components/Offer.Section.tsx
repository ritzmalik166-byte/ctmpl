import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cardLook } from "../constants/paper";
import type { OfferProps } from "../types";
import SectionHeader from "./SectionHeader";
import { TABLET_LONE_CARD } from "../constants/type";
import OfferReveal from "./Offer.Reveal";

/** Card width per row size (Figma: 396 px three to a row, 291 px four to a row; rows fill the 1237 px column). */
const CARD_WIDTH = { 3: 396, 4: 291 } as const;

const marker = (kind: "letters" | "numbers", index: number) =>
  kind === "letters" ? String.fromCharCode(65 + index) : String(index + 1).padStart(2, "0");

/**
 * 03 · What we offer (Figma 314:78): ruled index cards taped to the wall,
 * three or four to a row; a short last row is centred.
 */
function OfferSection({ eyebrow = "What we offer", headline, lead, markers = "letters", columns = 3, items, height }: OfferProps) {
  const width = CARD_WIDTH[columns];
  const scale = width / CARD_WIDTH[3];
  const layout = {
    "--h": height ? `calc(${height}px * var(--hs))` : undefined,
    "--card": `${width}px`,
    "--gap": `calc((100% - ${columns * width}px * var(--hs)) / ${columns - 1})`, // rows fill the column (1237 px, wider on large screens)
  } as CSSProperties;

  return (
    <OfferReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-(--h) lg:pt-[94px] lg:pb-28`} style={layout}>
        <SectionHeader eyebrow={eyebrow} headline={headline} lead={lead} />

        <ul data-offer="cards" className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-[61.9px] lg:flex lg:flex-wrap lg:justify-center lg:gap-x-(--gap) lg:gap-y-10">
          {items.map((item, index) => {
            const look = cardLook(index);
            return (
              <li key={item.title} data-offer="slot" className={`flex wide-zoom lg:w-(--card) ${TABLET_LONE_CARD}`}>
                {/* the card and its tape sit a pixel or two off their slot, as pinned up by hand */}
                <div data-offer="card" className="relative flex w-full" style={{ translate: `${look.x * scale}px ${look.y * scale}px` }}>
                  <article
                    data-offer="paper"
                    className="relative flex w-full flex-col overflow-hidden rounded-[4px] bg-index-card px-6 pt-[22px] pb-[29px] drop-shadow-note"
                    style={{ rotate: `${look.rotate}deg` }}
                  >
                    <p data-offer="marker" className="font-inter text-[15px] leading-[17px] font-bold tracking-[1px] text-terracotta-deep">{marker(markers, index)}</p>
                    <h3 data-offer="title" className="mt-[5px] text-[21px] leading-[26px] font-bold text-ink-warm">{item.title}</h3>
                    <span data-offer="rule" aria-hidden="true" className="-mx-6 mt-2 block h-[1.5px] bg-[rgb(233_169_154/0.8)]" />
                    {/* a pale blue rule under every line of text */}
                    <p data-offer="text" className="-mx-6 mt-[10.5px] bg-[repeating-linear-gradient(to_bottom,transparent_0_23px,rgb(183_205_224/0.45)_23px_24px)] bg-position-[0_1px] px-6 pb-px font-inter text-[15.5px] leading-6 text-stone">
                      {item.text}
                    </p>
                    {/* the light catching the card under the pointer (shown on hover) */}
                    <span
                      data-offer="sheen"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgb(255_255_255/0.55),rgb(255_255_255/0)_55%)] opacity-0 mix-blend-soft-light"
                    />
                  </article>
                  <Tape data-offer="tape" width={68} rotate={look.tape} className="-top-2.5 left-[calc(50%-34px)]" />
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </OfferReveal>
  );
}

export default OfferSection;
