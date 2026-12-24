import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import HeroReveal from "@/features/service-floor/components/Hero.Reveal";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { clientsHero } from "../constants/clients.constants";
import HeroPresentation from "./Hero.Presentation";

/**
 * 01 · Clients hero: breadcrumb, label, headline, intro and two buttons on the
 * left; on the right, unframed, one of our team presenting a table of model
 * buildings (our premium clients, a logo on each) to a thinking client, the two
 * of them talking it through (Hero.Presentation). Below lg the scene drops under
 * the copy. The copy's entrance is the service floors' (Hero.Reveal, via `data-hero`).
 */
function HeroSection() {
  const { crumb, eyebrow, headline, intro, actions, alt } = clientsHero;
  const [primary, secondary] = actions;

  return (
    <HeroReveal id="clients-hero" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="reception" />

      <Container className="relative grid items-center gap-12 pt-[120px] pb-20 lg:grid-cols-[minmax(0,calc(470px*var(--hs)))_minmax(0,1fr)] lg:gap-8 lg:pt-[130px] lg:pb-14">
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
            className="mt-[11px] text-[38px] leading-[normal] font-semibold tracking-[-1px] text-ink sm:text-[48px] xl:text-[52px]"
          >
            <HeadlineText headline={headline} />
          </h1>

          <BodyText data-hero="intro" className="mt-[26px] max-w-[calc(560px*var(--hs))]">
            {intro}
          </BodyText>

          <div data-hero="actions" className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={primary.href} title={primary.label} variant="gradient" className="max-sm:w-full sm:w-[185px]">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} title={secondary.label} variant="paper" className="max-sm:w-full sm:w-[185px]">
              {secondary.label}
            </ButtonLink>
          </div>

          {/* the paper airplane gliding towards the presentation (desktop only) */}
          <Image
            data-hero="plane"
            src={paperAirplane}
            alt="Paper plane drawn beside the clients page heading" title="Paper plane drawn beside the clients page heading" aria-hidden="true"
            width={154}
            height={90}
            className="pointer-events-none absolute -top-14 right-[-30px] hidden h-[90px] w-[154px] -rotate-2 opacity-90 wide-zoom xl:block"
          />
        </div>

        {/* the property presentation */}
        <div data-hero="panel" className="relative mx-auto mt-16 w-full max-w-[720px] sm:mt-12 lg:mt-0 lg:mr-0 xl:max-w-[calc(780px*var(--hs))]">
          <HeroPresentation alt={alt} />
        </div>
      </Container>
    </HeroReveal>
  );
}

export default HeroSection;
