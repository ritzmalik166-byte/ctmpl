import type { CSSProperties } from "react";
import Link from "next/link";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import { DESKTOP_FIT } from "../constants/about.layout";
import ButtonLink from "@/components/ui/ButtonLink";
import { heroContent } from "../constants/about.constants";
import { PaperWall } from "./Paper";
import { Eyebrow, HeadlineText } from "./SectionIntro";
import HeroScene from "./Hero.Scene";

/** 01 · Page hero: breadcrumb, headline and intro beside the meeting at the laptop. */
function HeroSection() {
  const { breadcrumb, eyebrow, headline, intro, belief, actions } = heroContent;

  return (
    <section id="about" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-[120px] pb-16 lg:pt-[150px] lg:flex lg:min-h-[calc(720px*var(--hs))] lg:items-start lg:pb-20`}>
        <div className="relative z-10 lg:w-[calc(600px*var(--hs))] lg:shrink-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex font-typewriter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre   text-terracotta-deep uppercase">
              {breadcrumb.map((crumb, index) => (
                <Fragment key={crumb.href}>
                  {index > 0 && <li aria-hidden="true">{"  /  "}</li>}
                  <li>
                    <Link href={crumb.href} title={crumb.label} aria-current={index === breadcrumb.length - 1 ? "page" : undefined} className="hover:underline">
                      {crumb.label}
                    </Link>
                  </li>
                </Fragment>
              ))}
            </ol>
          </nav>

          <Eyebrow className="mt-[17px]">{eyebrow}</Eyebrow>

          <h1 className="mt-[11px] text-[40px] leading-[normal] font-semibold tracking-[-1px] text-ink sm:text-[48px] lg:text-[52px]">
            <HeadlineText headline={headline} />
          </h1>

          {intro.map((text, index) => (
            <p
              key={index}
              className={`${index > 0 ? "mt-4" : "mt-[26px]"} max-w-[calc(560px*var(--hs))] font-inter text-base leading-[26px] tracking-[-0.2px] text-stone sm:text-lg sm:leading-[28.5px]`}
            >
              {text}
            </p>
          ))}
          <p className="mt-4 max-w-[calc(560px*var(--hs))] font-inter text-base leading-[26px] tracking-[-0.2px] text-stone sm:text-lg sm:leading-[28.5px]">
            {belief}
          </p>

          <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            {actions.map((action) => (
              <ButtonLink key={action.label} href={action.href} title={action.label} variant={action.variant} style={{ "--w": `${action.width}px` } as CSSProperties} className="max-sm:w-full sm:w-(--w)">
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>

        {/* the meeting scene: beside the copy from lg (held to 594px so it doesn't crowd the copy), under it below */}
        <div className="mx-auto mt-12 max-w-[600px] lg:mx-0 lg:mt-0 lg:ml-auto lg:w-[calc(594px*var(--hs))] lg:max-w-none lg:shrink-0 lg:self-center">
          <HeroScene />
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
