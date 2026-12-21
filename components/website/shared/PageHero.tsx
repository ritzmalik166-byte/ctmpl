import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "./handwriting";
import ButtonLink from "@/components/ui/ButtonLink";
import { Pin, PaperWall, Tape, type tints } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText, type Headline } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";

/**
 * 01 · Page hero of the inner pages (Portfolio, Clients, Blog, Careers,
 * Contact us, Podcasts; Figma 316:6 and its sisters): breadcrumb, label,
 * headline, intro and two buttons on the left; the page's paper-craft scene on
 * a framed panel on the right, taped up, with a pinned caption under it.
 * Desktop (lg+) is the Figma 1440 frame (zoomed to fit between lg and xl);
 * below lg the scene drops under the copy.
 */

export type PageHeroProps = {
  /** The last breadcrumb ("Portfolio"); Home comes first. */
  crumb: string;
  eyebrow: string;
  headline: Headline;
  /** Headline size and line height in Figma px (62/66, 58/61, 64/68 or 60/64). */
  headlineSize: readonly [size: number, leading: number];
  intro: string;
  actions: readonly [HeroAction, HeroAction];
  tint: keyof typeof tints;
  scene: {
    image: StaticImageData;
    alt: string;
    /** The panel's top-left in the Figma frame and its size (px). */
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** The pinned caption under the scene and its paper's width. */
  caption: { text: string; width: number };
};

type HeroAction = { label: string; href: string; width: number };

/** The 1237 px column starts 101.5 px into the 1440 frame. */
const COLUMN_X = 101.5;

function PageHero({ crumb, eyebrow, headline, headlineSize, intro, actions, tint, scene, caption }: PageHeroProps) {
  const [size, leading] = headlineSize;
  const panel = {
    // (from the column's right edge, so the scene stays at the right of a wider column on large screens)
    // (and on wide pages, from 1450px, it grows by --hs: see globals.css)
    "--x": `calc(100% - ${1237 - (scene.x - COLUMN_X)}px * var(--hs))`,
    "--y": `calc(${scene.y}px * var(--hs))`,
    "--w": `calc(${scene.width}px * var(--hs))`,
    aspectRatio: `${scene.width} / ${scene.height}`,
  } as CSSProperties;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint={tint} />

      <Container className={`${DESKTOP_FIT} relative pt-[120px] pb-24 lg:h-[calc(720px*var(--hs))] lg:pt-[150px] lg:pb-0`}>
        <div className="relative z-10 lg:w-[calc(600px*var(--hs))]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-inter text-xs leading-[13.5px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              <li>
                <Link href="/" className="hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">{"  /  "}</span>
              </li>
              <li aria-current="page">{crumb}</li>
            </ol>
          </nav>

          <Eyebrow className="mt-[16.5px]">{eyebrow}</Eyebrow>

          <h1
            className="mt-[11px] text-[38px] leading-[44px] font-semibold tracking-[-1px] text-ink sm:text-[48px] sm:leading-[54px] lg:text-(length:--size) lg:leading-(--leading)"
            style={{ "--size": `${size}px`, "--leading": `${leading}px` } as CSSProperties}
          >
            <HeadlineText headline={headline} />
          </h1>

          <BodyText className="mt-[26px] max-w-[calc(560px*var(--hs))]">{intro}</BodyText>

          <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            {actions.map((action, index) => (
              <ButtonLink
                key={action.label}
                href={action.href}
                variant={index === 0 ? "gradient" : "paper"}
                className="max-sm:w-full sm:w-(--w)"
                style={{ "--w": `${action.width}px` } as CSSProperties}
              >
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>

        {/* the paper airplane gliding between the copy and the panel (desktop only) */}
        <Image
          src={paperAirplane}
          alt=""
          width={154}
          height={90}
          className="pointer-events-none absolute top-[92px] left-[458.5px] z-20 hidden h-[90px] w-[154px] origin-top-left wide-zoom -rotate-2 opacity-90 lg:block"
        />

        {/* the scene panel, its shadow paper offset behind it, the tape and the pinned caption */}
        <div className="relative mx-auto mt-16 w-full max-w-(--w) lg:absolute lg:top-(--y) lg:left-(--x) lg:mt-0 lg:w-(--w)" style={panel}>
          <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rounded-[28px] bg-[#e8d9c2]" />
          <div className="relative size-full overflow-hidden rounded-[28px] bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.18)]">
            <Image
              src={scene.image}
              alt={scene.alt}
              fill
              sizes={`(min-width: 1024px) ${Math.round(scene.width * 1.2)}px, 100vw`}
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute inset-0 rounded-[28px] border-10 border-white" />
          </div>

          <Tape width={90} rotate={3} className="top-[-10px] left-[calc(50%-40px)] origin-top-left" />

          {/* at least its Figma width; it grows with the caption's face (see HANDWRITING) */}
          <div
            className="absolute top-[calc(100%-56px)] -left-2 z-10 h-16 w-max min-w-(--cw) origin-top-left rotate-3 rounded-[4px] bg-notepaper px-[18px] pt-3.5 shadow-[0_10px_24px_rgb(61_41_20/0.13)] sm:-left-[34px]"
            style={{ "--cw": `${caption.width}px` } as CSSProperties}
          >
            <p className={`${HANDWRITING} text-2xl leading-[30.2px] font-bold whitespace-nowrap text-marker-navy`}>{caption.text}</p>
            <Pin color="red" className="-top-[9px] left-[calc(50%-7px)] -rotate-3" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default PageHero;
