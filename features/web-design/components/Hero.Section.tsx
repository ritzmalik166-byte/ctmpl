import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { floorLabel, getFloor, links } from "@/features/service-floor/constants/floors";
import { webDesignHero } from "../constants/webDesign.constants";
import HeroDeveloper from "./Hero.Developer";
import { FLOOR_H1_TYPE, FLOOR_LEAD_TYPE } from "@/features/service-floor/constants/type";

const FLOOR = "web-designing-and-development";

/**
 * 01 · Hero: the same copy column as the other service floors (breadcrumb,
 * floor label, headline, intro, two buttons), beside the developer at his desk,
 * live and bare (no frame), like the other floors' cut-out creatives.
 * Below lg the scene drops under the copy.
 */
function HeroSection() {
  const { headline, intro, actions, alt } = webDesignHero;
  const breadcrumb = [
    { label: "Home", href: "/" },
    { label: "Services", href: links.services },
  ];

  return (
    <section id="floor" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className="relative grid items-center gap-16 pt-[120px] pb-28 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:gap-12 lg:pt-[150px] lg:pb-32">
        <div className="relative z-10">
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
              <li aria-current="page">{getFloor(FLOOR).name}</li>
            </ol>
          </nav>

          <Eyebrow className="mt-[17px]">{floorLabel(FLOOR)}</Eyebrow>

          <h1 className={`mt-[11px] ${FLOOR_H1_TYPE} text-ink`}>
            <HeadlineText headline={headline} titleCase />
          </h1>

          <div className="mt-[26px] max-w-[540px]">
            {intro.map((text, index) => (
              <BodyText key={index} type={FLOOR_LEAD_TYPE} className={index > 0 ? "mt-4" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>

          <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={actions.primary.href} title={actions.primary.label} variant="gradient" className="max-sm:w-full sm:min-w-[185px]">
              {actions.primary.label}
            </ButtonLink>
            <ButtonLink href={actions.secondary.href} title={actions.secondary.label} variant="paper" className="max-sm:w-full sm:min-w-[190px]">
              {actions.secondary.label}
            </ButtonLink>
          </div>
        </div>

        {/* the developer at his desk */}
        <div className="relative mx-auto w-full max-w-[640px] lg:max-w-[700px]">
          <HeroDeveloper alt={alt} />
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
