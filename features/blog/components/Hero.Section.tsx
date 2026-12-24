import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import HeroReveal from "@/features/service-floor/components/Hero.Reveal";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { blogHero } from "../constants/blog.constants";
import { BLOG_BODY, BLOG_H1 } from "../constants/blog.type";
import type { HeroSearch } from "../lib/heroSearch";
import HeroThinker from "./Hero.Thinker";

/**
 * 01 · Blog hero, "The writers' room": breadcrumb, label, headline, intro and
 * two buttons on the left; the thinker under his live search bar on the
 * right, unframed (below lg it drops under the copy). The copy's entrance is
 * the service floors' (Hero.Reveal, via `data-hero`); the scene runs its own
 * animation (Hero.Thinker).
 */
function HeroSection({ searches }: { searches: HeroSearch[] }) {
  const { crumb, eyebrow, headline, intro, actions, alt } = blogHero;
  const [primary, secondary] = actions;

  return (
    <HeroReveal id="blog-hero" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className="relative grid items-center gap-16 pt-[120px] pb-28 lg:grid-cols-[minmax(0,calc(540px*var(--hs)))_minmax(0,1fr)] lg:gap-12 lg:pt-[150px] lg:pb-32">
        <div className="relative z-10">
          <nav data-hero="crumbs" aria-label="Breadcrumb">
            <ol className="flex flex-wrap font-typewriter text-xs leading-[13px] font-bold tracking-[1.2px] whitespace-pre text-terracotta-deep uppercase">
              <li>
                <Link href="/" title="Home" className="hover:underline">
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
            className={`mt-[11px] ${BLOG_H1} text-ink`}
          >
            <HeadlineText headline={headline} titleCase />
          </h1>

          <BodyText data-hero="intro" type={BLOG_BODY} className="mt-[26px] max-w-[calc(540px*var(--hs))]">
            {intro}
          </BodyText>

          <div data-hero="actions" className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={primary.href} title={primary.label} variant="gradient" className="max-sm:w-full sm:w-[185px]">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} title={secondary.label} variant="paper" className="max-sm:w-full sm:w-[200px]">
              {secondary.label}
            </ButtonLink>
          </div>

          {/* the paper airplane gliding towards the desk (desktop only) */}
          <Image
            data-hero="plane"
            src={paperAirplane}
            alt="Paper plane drawn beside the blog page heading" title="Paper plane drawn beside the blog page heading" aria-hidden="true"
            width={154}
            height={90}
            className="pointer-events-none absolute -top-14 right-[-40px] hidden h-[90px] w-[154px] -rotate-2 opacity-90 wide-zoom xl:block"
          />
        </div>

        {/* the thinker and his search */}
        <div data-hero="panel" className="relative mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:-my-6 lg:max-w-[calc(420px*var(--hs))]">
          <HeroThinker searches={searches} alt={alt} />
        </div>
      </Container>
    </HeroReveal>
  );
}

export default HeroSection;
