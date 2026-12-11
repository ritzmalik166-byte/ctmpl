import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import HeroReveal from "@/features/service-floor/components/Hero.Reveal";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { blogHero } from "../constants/blog.constants";
import HeroTypewriter from "./Hero.Typewriter";

/**
 * 01 · Blog hero, "The writers' room": breadcrumb, label, headline, intro and
 * two buttons on the left; the live typewriter desk on a framed, taped-up
 * panel with a pinned caption on the right (below lg it drops under the copy).
 * The copy's entrance is the service floors' (Hero.Reveal, via `data-hero`);
 * the scene runs its own animation (Hero.Typewriter).
 */
function HeroSection() {
  const { crumb, eyebrow, headline, intro, actions, caption } = blogHero;
  const [primary, secondary] = actions;

  return (
    <HeroReveal id="blog-hero" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className="relative grid items-center gap-16 pt-[120px] pb-28 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:gap-12 lg:pt-[150px] lg:pb-32">
        <div className="relative z-10">
          <nav data-hero="crumbs" aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-typewriter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              <li>
                <Link href="/" className="hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">{"  /  "}</span>
              </li>
              <li aria-current="page">{crumb}</li>
            </ol>
          </nav>

          <Eyebrow data-hero="label" className="mt-[17px]">
            {eyebrow}
          </Eyebrow>

          <h1
            data-hero="heading"
            className="mt-[11px] text-[38px] leading-[44px] font-semibold tracking-[-1px] text-ink sm:text-[48px] sm:leading-[54px] xl:text-[60px] xl:leading-[64px]"
          >
            <HeadlineText headline={headline} />
          </h1>

          <BodyText data-hero="intro" className="mt-[26px] max-w-[540px]">
            {intro}
          </BodyText>

          <div data-hero="actions" className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={primary.href} variant="gradient" className="max-sm:w-full sm:w-[185px]">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="paper" className="max-sm:w-full sm:w-[200px]">
              {secondary.label}
            </ButtonLink>
          </div>

          {/* the paper airplane gliding towards the desk (desktop only) */}
          <Image
            data-hero="plane"
            src={paperAirplane}
            alt=""
            width={154}
            height={90}
            className="pointer-events-none absolute -top-14 right-[-40px] hidden h-[90px] w-[154px] -rotate-2 opacity-90 xl:block"
          />
        </div>

        {/* the writers' room panel (640 × 480 stage) */}
        <div data-hero="panel" className="relative mx-auto w-full max-w-[660px]">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rounded-[28px] bg-[#e8d9c2]" />
          <div className="relative aspect-[640/480] overflow-hidden rounded-[28px] bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.18)]">
            <HeroTypewriter />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 rounded-[28px] border-10 border-white" />
          </div>

          <Tape data-hero="tape" width={90} rotate={3} className="top-[-7.5px] left-[calc(50%-40.5px)]" />

          <div data-hero="caption" className="absolute top-[calc(100%-36px)] -left-2 z-50 w-max max-w-[calc(100vw-24px)] sm:-left-[30px]">
            <Note color="notepaper" rotate={3} className="h-16 px-[22px] pt-3.5">
              <p className="font-instrument text-xl leading-[30.2px] font-bold whitespace-nowrap text-marker-navy sm:text-2xl">{caption}</p>
            </Note>
            <Pin color="red" className="-top-[15px] left-[calc(50%-5.2px)]" />
          </div>
        </div>
      </Container>
    </HeroReveal>
  );
}

export default HeroSection;
