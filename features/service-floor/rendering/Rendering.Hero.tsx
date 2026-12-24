import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { floorLabel, getFloor, links } from "../constants/floors";
import RenderingHeroScene from "./Rendering.HeroScene";
import type { RenderingHeroProps } from "./types";
import { FLOOR_H1_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

/**
 * 01 · Page hero of the 3D rendering floor (Figma CTM Radio file, 3:3).
 * Desktop (lg+) is the 1440 frame: copy on the left from y 214 and the
 * render-desk scene (560 × 448, mirrored as in Figma, no shadow; animated in
 * Rendering.HeroScene) on the column's right edge at y 175. Below lg the scene drops under the copy at full width.
 */
function RenderingHero({ floor, headline, intro, actions }: RenderingHeroProps) {
  const { name } = getFloor(floor);
  const breadcrumb = [
    { label: "Home", href: "/" },
    { label: "Services", href: links.services },
  ];

  return (
    <section id="floor" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-[120px] pb-20 lg:min-h-[calc(720px*var(--hs))] lg:pt-[214px] lg:pb-16`}>
        <div className="relative z-10 lg:w-[calc(600px*var(--hs))]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-inter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              {breadcrumb.map((crumb) => (
                <li key={crumb.href}>
                  <Link href={crumb.href} title={crumb.label} className="hover:underline">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true">{"  /  "}</span>
                </li>
              ))}
              <li aria-current="page">{name}</li>
            </ol>
          </nav>

          <Eyebrow className="mt-[17px]">{floorLabel(floor)}</Eyebrow>

          <h1 className={`mt-[11px] ${FLOOR_H1_TYPE} text-ink`}>
            <HeadlineText headline={headline} titleCase />
          </h1>

          <BodyText type={FLOOR_LEAD_TYPE} className="mt-[22px] max-w-[calc(560px*var(--hs))]">{intro}</BodyText>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={actions.primary.href} title={actions.primary.label} variant="gradient" className="max-sm:w-full sm:min-w-[185px]">
              {actions.primary.label}
            </ButtonLink>
            <ButtonLink href={actions.secondary.href} title={actions.secondary.label} variant="paper" className="max-sm:w-full sm:min-w-[203px]">
              {actions.secondary.label}
            </ButtonLink>
          </div>
        </div>

        {/* the render desk, alive (Rendering.HeroScene): 560 × 448, right edge on the column's right edge */}
        <div className="relative mx-auto mt-14 aspect-[560/448] w-full max-w-[560px] wide-zoom lg:absolute lg:top-[175px] lg:right-0 lg:mt-0 lg:w-[560px]">
          <RenderingHeroScene alt="Paper-craft 3D artist at his desk, rendering exterior, interior, floor plan, walkthrough and landscape views on a large monitor, a scale model and rolled drawings beside him." />
        </div>
      </Container>
    </section>
  );
}

export default RenderingHero;
