import type { CSSProperties } from "react";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import { DESKTOP_FIT } from "../constants/about.layout";
import ButtonLink from "@/components/ui/ButtonLink";
import { marketContent } from "../constants/about.constants";
import { PaperWall, Tape } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";

/** 10 · Brand market penetration: relationships, research, reach, and the green "meeting room" card (Figma 286:377). */
function MarketPenetrationSection() {
  const { eyebrow, headline, paragraphs, cta } = marketContent;

  return (
    <section id="market-penetration" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col items-center gap-14 pt-20 pb-24 lg:pt-[94px] lg:h-[640px] lg:flex-row lg:items-start lg:justify-between lg:pb-0`}>
        <div className="w-full lg:w-[600px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-6">{paragraphs[0]}</BodyText>
          <BodyText className="mt-4 lg:mt-[16.5px]">{paragraphs[1]}</BodyText>
        </div>

        <div className="relative w-full max-w-[518px] lg:mt-[20.5px] lg:-mr-[3.6px] lg:w-[518px] lg:shrink-0">
          <div className="rounded-[14px] bg-board-green px-6 pt-[44px] pb-[29px] drop-shadow-note sm:px-10 lg:h-[400px]" style={{ rotate: "-1.2deg" }}>
            <p className="font-typewriter text-[13px] leading-[14.5px] font-bold tracking-[1.6px] text-board-cream">{cta.label}</p>
            <h2 className="mt-[17.5px] text-[28px] leading-[34px] font-bold text-[#fbf7ee] sm:text-4xl sm:leading-10">
              {cta.title[0]}
              <br />
              {cta.title[1]}
            </h2>

            <p className="mt-[30px] font-inter text-[15.5px] leading-[25px] font-medium text-[#e7e1d2]">
              {cta.phones.map((phone, index) => (
                <Fragment key={phone.href}>
                  {index > 0 && <span aria-hidden="true" className="whitespace-pre">{"   ·   "}</span>}
                  <a href={phone.href} className="whitespace-nowrap hover:underline">
                    {phone.text}
                  </a>
                </Fragment>
              ))}
              <br />
              <a href={cta.email.href} className="hover:underline">
                {cta.email.text}
              </a>
            </p>

            <div className="mt-[34px] flex flex-col gap-3.5 sm:flex-row">
              {cta.actions.map((action) => (
                <ButtonLink
                  key={action.label}
                  href={action.href}
                  variant={action.variant}
                  {...("external" in action ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  style={{ "--w": `${action.width}px` } as CSSProperties}
                  className="max-sm:w-full sm:w-(--w)"
                >
                  {action.label}
                </ButtonLink>
              ))}
            </div>

            <p className="mt-[30px] font-caveat text-[22px] leading-[27px] font-bold text-board-cream">{cta.address}</p>
          </div>
          <Tape width={90} rotate={2} className="-top-[2.97px] left-[calc(50%-43.5px)]" />
        </div>
      </Container>
    </section>
  );
}

export default MarketPenetrationSection;
