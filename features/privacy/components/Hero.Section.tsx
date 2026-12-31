import type { CSSProperties } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { LAST_UPDATED, policySections, privacyHero, READ_MINUTES } from "../constants/privacy.constants";
import HeroFile from "./Hero.File";
import HeroMotion from "./Hero.Motion";

/** The quick links under the intro: paper tags straight to the parts most people look for. */
const QUICK = ["collecting-your-data", "tracking-and-cookies", "sharing-your-data", "delete-your-data"] as const;
const TAG_TILT = [-2, 1.5, -1, 2];

/**
 * 01 · Hero: breadcrumb, label, headline, intro, the last-updated line, quick
 * links and two buttons on the left; the privacy file (Hero.File) on the right
 * (under the copy below lg).
 */
function HeroSection() {
  const { crumb, eyebrow, headline, intro, actions } = privacyHero;
  const quick = QUICK.map((id) => policySections.find((s) => s.id === id)!);

  return (
    <HeroMotion className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="rose" />

      <Container className="relative grid items-center gap-14 pt-[120px] pb-12 sm:pb-24 lg:min-h-[calc(720px*var(--hs))] lg:grid-cols-[minmax(0,1fr)_calc(470px*var(--hs))] lg:gap-[calc(56px*var(--hs))] lg:pt-[140px] xl:grid-cols-[minmax(0,1fr)_calc(520px*var(--hs))]">
        <div className="relative z-10">
          <nav data-pv-in aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-inter text-xs leading-[13.5px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              <li>
                <Link href="/" title="Home" className="hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">{"  /  "}</span>
              </li>
              <li aria-current="page">{crumb}</li>
            </ol>
          </nav>

          <Eyebrow data-pv-in className="mt-[16.5px]">
            {eyebrow}
          </Eyebrow>

          <h1 data-pv-title className="mt-[11px] text-[38px] leading-[1.12] font-semibold tracking-[-1px] text-ink sm:text-[48px] lg:text-[52px] xl:text-[58px]">
            <HeadlineText headline={headline} />
          </h1>

          <p data-pv-in className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-inter text-[13px] font-semibold tracking-[0.4px] text-ink-warm">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="size-2 rounded-full bg-marker-green shadow-[0_0_0_3px_rgb(62_128_95/0.18)]" />
              Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>
            </span>
            <span aria-hidden="true" className="text-stone/60">
              ·
            </span>
            <span>{policySections.length} sections</span>
            <span aria-hidden="true" className="text-stone/60">
              ·
            </span>
            <span>About {READ_MINUTES} min read</span>
          </p>

          <BodyText data-pv-in className="mt-6 max-w-[calc(580px*var(--hs))]">
            {intro}
          </BodyText>

          <ul data-pv-tags aria-label="Jump to" className="mt-7 flex flex-wrap gap-2.5">
            {quick.map((s, i) => (
              <li key={s.id} data-pv-tag style={{ "--t": `${TAG_TILT[i]}deg` } as CSSProperties}>
                <a
                  href={`#${s.id}`} title={s.short}
                  className="group/tag relative inline-flex items-center gap-2 rounded-[3px] bg-notepaper py-2 pr-3.5 pl-5 font-inter text-[13px] font-semibold text-ink-warm shadow-[0_4px_8px_rgb(61_41_20/0.12)] transition-[translate,rotate,box-shadow,background-color] duration-300 ease-[cubic-bezier(.3,1.7,.45,1)] [rotate:var(--t)] hover:-translate-y-1 hover:[rotate:0deg] hover:bg-note-yellow hover:shadow-[0_10px_18px_rgb(61_41_20/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue"
                >
                  {/* the tag's punched hole */}
                  <span aria-hidden="true" className="absolute top-1/2 left-2 size-1.5 -translate-y-1/2 rounded-full bg-paper-wall shadow-[inset_0_1px_1px_rgb(61_41_20/0.3)]" />
                  {s.short}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover/tag:translate-x-1">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div data-pv-in className="mt-9 flex flex-col gap-3.5 sm:flex-row">
            {actions.map((action, index) => (
              <ButtonLink key={action.label} href={action.href} title={action.label} variant={index === 0 ? "gradient" : "paper"} className="max-sm:w-full sm:w-[205px]">
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </div>

        <HeroFile className="mx-auto max-w-[350px] sm:max-w-[460px] lg:max-w-none" />
      </Container>
    </HeroMotion>
  );
}

export default HeroSection;
