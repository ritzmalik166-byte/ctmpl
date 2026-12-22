import Container from "@/components/ui/Container";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import RenderingPicture from "./Rendering.Picture";
import { ServicesReveal } from "./Rendering.Reveal";
import type { RenderingService, RenderingServicesProps } from "./types";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE, TABLET_LONE_CARD } from "../constants/type";

/**
 * How a card is laid out (Figma 3:62, all cards 14 px of paper round the picture):
 * - feature: picture on the left (400 × 545), text on the right, 34 px padding
 * - stack: picture on top (368 × 214), text under it, 10 px padding
 * - wide: text on the left (568), picture on the right (640 × 382), 34 px padding
 * Below lg every card is a stack.
 */
type Layout = "feature" | "stack" | "wide";

function ServiceCard({ item, layout, className }: { item: RenderingService; layout: Layout; className?: string }) {
  const roomy = layout !== "stack";
  return (
    <article
      data-svc="card"
      className={cn(
        "relative flex flex-col gap-0 rounded-[4px] bg-index-card p-[14px] drop-shadow-note",
        layout === "feature" && "lg:grid lg:grid-cols-[400fr_388fr]",
        layout === "wide" && "lg:grid lg:grid-cols-[568fr_640fr]",
        className,
      )}
    >
      <RenderingPicture
        illustration={item.illustration}
        sizes={layout === "wide" ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 400px, 100vw"}
        className={cn(
          "aspect-[368/214] w-full",
          layout === "feature" && "lg:aspect-auto lg:h-full lg:min-h-[545px]",
          layout === "wide" && "lg:order-2 lg:aspect-auto lg:h-full lg:min-h-[382px]",
        )}
      />

      <div className={cn("px-2.5 pt-5 pb-3", roomy && "lg:p-[34px] lg:pr-[30px]")}>
        <p data-svc="label" className="font-inter text-[13px] leading-[15px] font-bold tracking-[1px] text-terracotta-deep uppercase">{item.label}</p>
        <h3
          data-svc="title"
          className={cn(
            "mt-3 text-2xl leading-7 font-bold tracking-[-0.3px] text-ink-warm",
            roomy && "lg:text-[30px] lg:leading-9",
          )}
        >
          {item.title}
        </h3>
        <span data-svc="rule" aria-hidden="true" className="mt-3 block h-0.5 bg-[rgb(233_169_154/0.8)]" />
        <p data-svc="text" className={cn("mt-3 font-inter text-[15px] leading-6 text-stone", roomy && "lg:text-base lg:leading-[27px]")}>{item.text}</p>
        <p data-svc="ideal" className="mt-3 font-inter text-[10px] leading-3 font-bold tracking-[1.2px] text-ink-warm/70 uppercase">Ideal for</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {item.idealFor.map((use) => (
            <li
              key={use}
              data-svc="chip"
              className="h-[27px] rounded-full border border-[#e2cfc4] bg-paper-cream px-3 py-1.5 font-inter text-xs leading-[15px] font-semibold whitespace-nowrap text-ink-warm"
            >
              {use}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/**
 * 03 · Our services on the 3D rendering floor (Figma CTM Radio file, 3:51):
 * header with a lead, then six taped photo cards — a feature card and a
 * stacked card, three stacked cards, and one wide card. Rows are 36 px
 * apart, cards 24 px apart. Below lg: one column (two on md for the stacks).
 * Motion: the cards and their contents in Rendering.Reveal, the pictures render themselves (Rendering.Render).
 */
function RenderingServices({ eyebrow, headline, lead, items }: RenderingServicesProps) {
  const [architecture, exterior, interior, floorPlan, landscape, township] = items;
  return (
    <ServicesReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:min-h-[calc(2024px*var(--hs))] lg:pt-[94px] lg:pb-[110px]`}>
        {/* headline 700 px; the lead (420 px) on the column's right, level with the headline */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:w-[calc(700px*var(--hs))]">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
          </div>
          <BodyText data-head="lead" type={FLOOR_LEAD_TYPE} className="lg:mt-12 lg:w-[calc(420px*var(--hs))] lg:shrink-0">{lead}</BodyText>
        </div>

        <div className="mt-14 grid gap-x-6 gap-y-9 md:grid-cols-2 lg:mt-[72px] lg:grid-cols-[816fr_396fr]">
          <div data-svc="slot" data-render-slot className="relative md:col-span-2 lg:col-span-1">
            <ServiceCard item={architecture} layout="feature" className="h-full lg:min-h-[573px]" />
            <Tape data-svc="tape" width={72.65} rotate={-3} className="-top-2.5 left-[calc(50%-36px)] lg:left-[372px]" />
          </div>
          <div data-svc="slot" data-render-slot className="relative md:max-lg:col-span-2">
            <ServiceCard item={exterior} layout="stack" className="h-full" />
            <Tape data-svc="tape" width={72.65} rotate={3} className="-top-2.5 left-[calc(50%-36px)]" />
          </div>
        </div>

        <div className="mt-9 grid gap-x-6 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {[interior, floorPlan, landscape].map((item, index) => (
            <div key={item.title} data-svc="slot" data-render-slot className={`relative ${TABLET_LONE_CARD}`}>
              <ServiceCard item={item} layout="stack" className="h-full lg:min-h-[549px]" />
              <Tape data-svc="tape" width={72.65} rotate={index % 2 ? -3 : 3} className="-top-2.5 left-[calc(50%-36px)]" />
            </div>
          ))}
        </div>

        <div data-svc="slot" data-render-slot className="relative mt-9">
          <ServiceCard item={township} layout="wide" className="lg:min-h-[410px]" />
          <Tape data-svc="tape" width={72.65} rotate={-3} className="-top-2.5 left-[calc(50%-36px)] lg:left-[calc(582/1236*100%)]" />
        </div>
      </Container>
    </ServicesReveal>
  );
}

export default RenderingServices;
