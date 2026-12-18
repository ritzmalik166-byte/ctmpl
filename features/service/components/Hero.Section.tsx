import type { CSSProperties } from "react";
import Link from "next/link";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "../constants/service.layout";
import { heroContent } from "../constants/service.constants";
import HeroScene from "./Hero.Scene";

/** 01 · Page hero: breadcrumb, headline and intro beside the receptionist dialling our services (Hero.Scene). */
function HeroSection() {
  const { breadcrumb, eyebrow, headline, intro, actions } = heroContent;

  return (
    <section id="services" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="rose" />

      <Container className={`${DESKTOP_FIT} relative pt-[120px] pb-16 lg:flex lg:min-h-[calc(720px*var(--hs))] lg:items-start lg:pt-[150px] lg:pb-[calc(28px*var(--hs))]`}>
        <div className="relative z-10 lg:w-[calc(600px*var(--hs))] lg:shrink-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex font-inter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              {breadcrumb.map((crumb, index) => (
                <Fragment key={crumb.href}>
                  {index > 0 && <li aria-hidden="true">{"  /  "}</li>}
                  <li>
                    <Link href={crumb.href} aria-current={index === breadcrumb.length - 1 ? "page" : undefined} className="hover:underline">
                      {crumb.label}
                    </Link>
                  </li>
                </Fragment>
              ))}
            </ol>
          </nav>

          <Eyebrow className="mt-[17px]">{eyebrow}</Eyebrow>

          <h1 className="mt-[11px] text-[40px] leading-[46px] font-semibold tracking-[-1px] text-ink sm:text-[52px] sm:leading-[58px] lg:text-[62px] lg:leading-[66px]">
            <HeadlineText headline={headline} titleCase />
          </h1>

          <p className="mt-[26px] max-w-[calc(560px*var(--hs))] lg:mt-[27px] font-inter text-base leading-[26px] tracking-[-0.2px] text-stone sm:text-lg sm:leading-[28.5px]">
            {intro}
          </p>

          <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row lg:mt-[33px]">
            {actions.map((action) => (
              <ButtonLink
                key={action.label}
                href={action.href}
                variant={action.variant}
                style={{ "--w": `${action.width}px` } as CSSProperties}
                className="max-sm:w-full sm:w-(--w)"
              >
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>

        {/* the receptionist at her phone: portrait, right-aligned, its call card in the empty space above the phone */}
        <div className="mx-auto mt-20 w-full max-w-[440px] lg:mx-0 lg:-mt-[calc(18px*var(--hs))] lg:-mr-[calc(12px*var(--hs))] lg:ml-auto lg:w-[calc(565px*var(--hs))] lg:max-w-none lg:shrink-0">
          <HeroScene />
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
