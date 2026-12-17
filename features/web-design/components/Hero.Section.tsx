import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, HeadlineText } from "@/features/about/components/SectionIntro";
import { floorLabel, getFloor, links } from "@/features/service-floor/constants/floors";
import paperAirplane from "@/public/images/website/about/paper-airplane.png";
import { webDesignHero } from "../constants/webDesign.constants";
import HeroDesk from "./Hero.Desk";

const FLOOR = "web-designing-and-development";

/**
 * 01 · Hero: the same copy column as the other service floors (breadcrumb,
 * floor label, headline, intro, two buttons), beside the floor's live paper
 * web desk on a framed, taped-up panel with a pinned caption.
 * Below lg the desk drops under the copy.
 */
function HeroSection() {
  const { headline, intro, actions, caption } = webDesignHero;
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
                  <Link href={crumb.href} className="hover:underline">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true">{"  /  "}</span>
                </li>
              ))}
              <li aria-current="page">{getFloor(FLOOR).name}</li>
            </ol>
          </nav>

          <Eyebrow className="mt-[17px]">{floorLabel(FLOOR)}</Eyebrow>

          <h1 className="mt-[11px] text-[38px] leading-[44px] font-semibold tracking-[-1px] text-ink sm:text-[48px] sm:leading-[54px] xl:text-[56px] xl:leading-[59px]">
            <HeadlineText headline={headline} />
          </h1>

          <div className="mt-[26px] max-w-[540px]">
            {intro.map((text, index) => (
              <BodyText key={index} className={index > 0 ? "mt-4" : undefined}>
                {text}
              </BodyText>
            ))}
          </div>

          <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href={actions.primary.href} variant="gradient" className="max-sm:w-full sm:min-w-[185px]">
              {actions.primary.label}
            </ButtonLink>
            <ButtonLink href={actions.secondary.href} variant="paper" className="max-sm:w-full sm:min-w-[190px]">
              {actions.secondary.label}
            </ButtonLink>
          </div>

          {/* the paper airplane gliding towards the desk (desktop only) */}
          <Image
            src={paperAirplane}
            alt=""
            width={154}
            height={90}
            className="pointer-events-none absolute -top-14 right-[-40px] hidden h-[90px] w-[154px] -rotate-2 opacity-90 xl:block"
          />
        </div>

        {/* the desk panel */}
        <div className="relative mx-auto w-full max-w-[660px]">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rounded-[28px] bg-[#e8d9c2]" />
          <div className="relative overflow-hidden rounded-[28px] bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.18)]">
            <HeroDesk />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] border-10 border-white" />
          </div>

          <Tape width={90} rotate={3} className="top-[-7.5px] left-[calc(50%-40.5px)]" />

          <div className="absolute top-[calc(100%-36px)] -left-2 z-10 w-max sm:-left-[30px]">
            <Note color="notepaper" rotate={3} className="h-16 px-[22px] pt-3.5">
              <p className="font-instrument text-xl leading-[30.2px] sm:text-2xl font-bold whitespace-nowrap text-marker-navy">{caption}</p>
            </Note>
            <Pin color="red" className="-top-[15px] left-[calc(50%-5.2px)]" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
