import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { floorLabel, getFloor, links } from "../constants/floors";
import type { HeroProps } from "../types";
import HeroReveal from "./Hero.Reveal";

/**
 * 01 · Page hero (Figma 314:6 and its sisters): breadcrumb, floor label,
 * headline, intro and two buttons on the left; the floor's paper-craft scene
 * on a framed panel on the right, taped up, with a pinned caption.
 * Desktop (lg+) is the Figma 1440 frame; below it the scene drops under the copy.
 * Pass `live` (a scene drawn and animated in code, on the same stage size) to
 * show it in the panel instead of the static picture. Pass `bare` to show the
 * scene on its own: no frame, border, backing card, tape or caption, and
 * nothing clipped. The entrance is in Hero.Reveal.
 */
function HeroSection({ floor, headline, headlineSize = "lg", tagline, intro, actions, scene, caption, live, bare = false }: HeroProps & { live?: ReactNode; bare?: boolean }) {
  const { name } = getFloor(floor);
  const breadcrumb = [
    { label: "Home", href: "/" },
    { label: "Services", href: links.services },
  ];
  const primary = actions?.primary ?? { label: "Start a project", href: links.contact };
  const secondary = actions?.secondary ?? { label: "All services", href: links.services };
  const panel = {
    "--x": `${scene.x}px`,
    "--w": `${scene.width}px`,
    aspectRatio: `${scene.width} / ${scene.height}`,
  } as CSSProperties;

  return (
    <HeroReveal id="floor" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="beige" />

      <Container className={`${DESKTOP_FIT} relative pt-[120px] pb-24 lg:min-h-[calc(720px*var(--hs))] lg:pt-[150px] lg:pb-20`}>
        <div className="relative z-10 lg:w-[calc(600px*var(--hs))]">
          <nav data-hero="crumbs" aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-inter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              {breadcrumb.map((crumb) => (
                <li key={crumb.href}>
                  <Link href={crumb.href} className="hover:underline">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true">{"  /  "}</span>
                </li>
              ))}
              <li aria-current="page">{name}</li>
            </ol>
          </nav>

          <Eyebrow data-hero="label" className="mt-[17px]">{floorLabel(floor)}</Eyebrow>

          <h1
            data-hero="heading"
            className={cn(
              "mt-[11px] text-[38px] leading-[44px] font-semibold tracking-[-1px] text-ink sm:text-[48px] sm:leading-[54px]",
              headlineSize === "lg" ? "lg:text-[58px] lg:leading-[61px]" : "lg:text-[56px] lg:leading-[59px]",
            )}
          >
            <HeadlineText headline={headline} />
          </h1>

          <div data-hero="intro" className="mt-[26px] max-w-[calc(560px*var(--hs))]">
            {tagline && <p className="mb-3 text-xl leading-7 font-semibold text-ink sm:text-[22px] sm:leading-[30px]">{tagline}</p>}
            {(typeof intro === "string" ? [intro] : intro).map((text, index) => (
              <BodyText key={index} className={index > 0 ? "mt-4" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>

          <div data-hero="actions" className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={primary.href} variant="gradient" className="max-sm:w-full sm:min-w-[185px]">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="paper" className="max-sm:w-full sm:min-w-[159.2px]">
              {secondary.label}
            </ButtonLink>
          </div>
        </div>

        {/* the paper airplane gliding between the copy and the panel (desktop only) */}
        <Image
          data-hero="plane"
          src={paperAirplane}
          alt=""
          width={154}
          height={90}
          className="pointer-events-none absolute top-[89.3px] left-[460px] z-20 hidden h-[90px] w-[154px] -rotate-2 opacity-90 wide-zoom lg:block"
        />

        {/* the scene panel: Figma x varies by floor, always 132 px from the top */}
        <div data-hero="panel" className="relative mx-auto mt-16 w-full max-w-(--w) wide-zoom lg:absolute lg:top-[132px] lg:left-(--x) lg:mt-0 lg:w-(--w)" style={panel}>
          {!bare && <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rounded-[28px] bg-[#e8d9c2]" />}
          <div className={cn("relative size-full", !bare && "overflow-hidden rounded-[28px] bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.18)]")}>
            {live ?? (
              <div className="absolute" style={{ inset: scene.padding ? 10 + scene.padding : 0 }}>
                <Image
                  src={scene.image}
                  alt={scene.alt}
                  fill
                  sizes={`(min-width: 1024px) ${scene.width}px, 100vw`}
                  loading="eager"
                  fetchPriority="high"
                  className={scene.padding ? "object-contain" : "object-cover"}
                />
              </div>
            )}
            {!bare && <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 rounded-[28px] border-10 border-white" />}
          </div>

          {!bare && (
            <>
              <Tape data-hero="tape" width={90} rotate={3} className="top-[-7.5px] left-[calc(50%-40.5px)]" />

              {/* the note grows with its text (never narrower than its Figma width), so no floor's caption runs off the paper */}
          <div
            data-hero="caption"
            className="absolute top-[calc(100%-50px)] -left-2 z-50 w-max max-w-[calc(100vw-24px)] sm:-left-[35.8px]"
            style={{ minWidth: caption.width }}
          >
            <Note color="notepaper" rotate={3} className="h-16 px-[22px] pt-3.5">
              <p className="font-instrument text-xl leading-[30.2px] font-bold whitespace-nowrap text-marker-navy sm:text-2xl">{caption.text}</p>
            </Note>
            <Pin color="red" className="-top-[15px] left-[calc(50%-5.2px)]" />
              </div>
            </>
          )}
        </div>
      </Container>
    </HeroReveal>
  );
}

export default HeroSection;
