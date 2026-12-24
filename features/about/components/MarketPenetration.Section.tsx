import type { CSSProperties } from "react";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import ButtonLink from "@/components/ui/ButtonLink";
import { marketContent } from "../constants/about.constants";
import { PaperWall, Tape } from "./Paper";
import { BodyText, Eyebrow, SectionHeading, titleCase } from "./SectionIntro";
// the case file's cover cloth (Best or nothing, and the home page's case files)
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";

/** The case file cover's navy and foil. */
const COVER = "#24303f";
const FOIL = "#c9a862";

/** 10 · Brand market penetration: relationships, research, reach, and the "meeting room" card, on the case file's navy linen cover. */
function MarketPenetrationSection() {
  const { eyebrow, headline, paragraphs, cta } = marketContent;

  return (
    <AboutReveal kind="market" id="market-penetration" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="blush" />

      <Container
        className={`${DESKTOP_FIT} relative flex flex-col items-center gap-14 pt-20 pb-24 lg:pt-[94px] lg:min-h-[calc(640px*var(--hs))] lg:flex-row lg:items-start lg:justify-between lg:pb-24`}
      >
        <div className="w-full lg:w-[calc(600px*var(--hs))]">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          {paragraphs.map((text, index) => (
            <BodyText data-ab="body" key={index} className={index > 0 ? "mt-4" : "mt-6"}>
              {text}
            </BodyText>
          ))}
        </div>

        <div className="relative w-full max-w-[518px] wide-zoom md:max-lg:max-w-none lg:mt-[20.5px] lg:-mr-[3.6px] lg:w-[518px] lg:shrink-0">
          <div
            data-ab="board"
            data-ab-hover=""
            className="relative rounded-[14px] px-6 pt-[44px] pb-[29px] drop-shadow-note sm:px-10"
            style={{
              rotate: "-1.2deg",
              backgroundColor: COVER,
              // a soft sheen over the navy linen, as on the case file's cover
              backgroundImage: `linear-gradient(135deg, rgb(255 255 255 / 0.07), transparent 50%, rgb(255 255 255 / 0.06)), url(${linenNavy.src})`,
              backgroundSize: "auto, 256px 256px",
            }}
          >
            {/* the foil stitch round the cover */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-[10px] border-[0.8px] border-dashed" style={{ borderColor: "rgb(201 168 98 / 0.45)" }} />
            <p className="font-typewriter text-[13px] leading-[14.5px] font-bold tracking-[1.6px]" style={{ color: FOIL }}>{cta.label}</p>
            <h2 className="mt-[17.5px] text-[28px] leading-[34px] font-bold text-[#fbf7ee] sm:text-4xl sm:leading-10">
              {titleCase(cta.title[0])}
              <br />
              {titleCase(cta.title[1])}
            </h2>

            {cta.intro.map((text, index) => (
              <p key={index} className={`${index > 0 ? "mt-2" : "mt-4"} font-inter text-[15.5px] leading-[24px] text-[#e7e1d2]`}>
                {text}
              </p>
            ))}

            <p className="mt-6 font-typewriter text-[11px] leading-[13px] font-bold tracking-[1.4px] uppercase" style={{ color: FOIL }}>{cta.phonesLabel}</p>
            <p className="mt-1.5 font-inter text-[15.5px] leading-[25px] font-medium text-[#e7e1d2]">
              {cta.phones.map((phone, index) => (
                <Fragment key={phone.href}>
                  {index > 0 && (
                    <span aria-hidden="true" className="whitespace-pre">
                      {"   ·   "}
                    </span>
                  )}
                  <a href={phone.href} title={phone.text} className="whitespace-nowrap hover:underline">
                    {phone.text}
                  </a>
                </Fragment>
              ))}
            </p>
            <p className="mt-3 font-typewriter text-[11px] leading-[13px] font-bold tracking-[1.4px] uppercase" style={{ color: FOIL }}>{cta.emailLabel}</p>
            <p className="mt-1.5 font-inter text-[15.5px] leading-[25px] font-medium text-[#e7e1d2]">
              <a href={cta.email.href} title={cta.email.text} className="hover:underline">
                {cta.email.text}
              </a>
            </p>

            <div className="mt-[30px] flex flex-col gap-3.5 sm:flex-row">
              {cta.actions.map((action) => (
                <ButtonLink
                  key={action.label}
                  href={action.href} title={action.label}
                  variant={action.variant}
                  {...("external" in action ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  style={{ "--w": `${action.width}px` } as CSSProperties}
                  className="max-sm:w-full sm:w-(--w)"
                >
                  {action.label}
                </ButtonLink>
              ))}
            </div>

            <p className="mt-[30px] font-instrument text-[22px] leading-[27px] font-bold text-[#ead7a6]">{cta.address}</p>
          </div>
          <Tape data-ab="tape" width={90} rotate={2} className="-top-[2.97px] left-[calc(50%-43.5px)]" />
        </div>
      </Container>
    </AboutReveal>
  );
}

export default MarketPenetrationSection;
