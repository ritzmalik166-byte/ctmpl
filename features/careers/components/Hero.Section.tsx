import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import HeroReveal from "@/features/service-floor/components/Hero.Reveal";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { careersHero } from "../constants/careers.constants";
import HeroWelcome from "./Hero.Welcome";
import { CAREERS_H1, CAREERS_PARA } from "./careers.type";

/**
 * 01 · Careers hero, "the welcome": breadcrumb, label, headline, intro and
 * two buttons on the left; on the right, unframed, our HR lead handing a new
 * joiner his welcome kit while they chat (below lg it drops under the copy).
 * The copy's entrance is the service floors' (Hero.Reveal, via `data-hero`);
 * the scene runs its own animation (Hero.Welcome).
 */
function HeroSection() {
  const { crumb, eyebrow, headline, intro, actions, alt } = careersHero;
  const [primary, secondary] = actions;

  return (
    <HeroReveal id="careers-hero" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className="relative grid items-center gap-14 pt-[120px] pb-24 lg:grid-cols-[minmax(0,calc(560px*var(--hs)))_minmax(0,1fr)] lg:gap-10 lg:pt-[140px] lg:pb-20">
        <div className="relative z-10">
          <nav data-hero="crumbs" aria-label="Breadcrumb">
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

          <Eyebrow data-hero="label" className="mt-[16.5px]">
            {eyebrow}
          </Eyebrow>

          <h1
            data-hero="heading"
            className={`mt-[11px] capitalize ${CAREERS_H1} text-ink`}
          >
            <HeadlineText headline={headline} titleCase />
          </h1>

          <BodyText data-hero="intro" type={CAREERS_PARA} className="mt-[26px] max-w-[calc(560px*var(--hs))]">
            {intro}
          </BodyText>

          <div data-hero="actions" className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={primary.href} title={primary.label} variant="gradient" className="max-sm:w-full sm:w-[210.8px]">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} title={secondary.label} variant="paper" className="max-sm:w-full sm:w-[159.2px]">
              {secondary.label}
            </ButtonLink>
          </div>

          {/* the paper airplane gliding towards the two of them (desktop only) */}
          <Image
            data-hero="plane"
            src={paperAirplane}
            alt="Paper plane drawn beside the careers page heading" title="Paper plane drawn beside the careers page heading" aria-hidden="true"
            width={154}
            height={90}
            className="pointer-events-none absolute -top-14 right-[-30px] hidden h-[90px] w-[154px] -rotate-2 opacity-90 wide-zoom xl:block"
          />
        </div>

        {/* the welcome */}
        <div data-hero="panel" className="relative mx-auto w-full max-w-[290px] sm:max-w-[340px] lg:-mt-4 lg:max-w-[370px] xl:max-w-[calc(405px*var(--hs))]">
          <HeroWelcome alt={alt} />
        </div>
      </Container>
    </HeroReveal>
  );
}

export default HeroSection;
