import Image from "next/image";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { Note, PaperWall, paperColors, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import tagDot from "@/public/images/website/about/tag-dot.svg";
import { visitorRegister } from "../constants/clients.constants";

const ROWS_PER_PAGE = 14;

/** One page of the register: the typed "No. / Visitor" heading, then a ruled line per visitor. */
function RegisterPage({ visitors, from }: { visitors: readonly string[]; from: number }) {
  return (
    <div className="px-4 pt-[26px]">
      <p className="flex gap-[17px] pl-2 font-typewriter text-[11px] leading-[12.4px] font-bold tracking-[1.2px] text-terracotta-deep">
        <span className="w-[23px]">NO.</span>
        <span>VISITOR</span>
      </p>
      <ol className="mt-[7.6px]">
        {visitors.map((name, index) => (
          <li key={name} className="flex h-[42px] items-end border-b border-[rgb(183_205_224/0.7)] pl-2">
            <span className="mb-[11px] w-10 shrink-0 font-typewriter text-xs leading-[13.5px] font-bold text-[#9a8f80]">
              {String(from + index).padStart(3, "0")}
            </span>
            <span className={`${HANDWRITING} truncate text-2xl leading-[30.2px] font-bold text-marker-navy`}>{name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * 03 · Visitor register (Figma 316:1021): label, headline, intro and the
 * sectors on paper tags on the left; the reception's leather-bound register
 * open on the right, a name hand-written on each ruled line, and a sticky
 * note pinned over its corner ("…and 200+ more brands").
 */
function VisitorRegisterSection() {
  const { eyebrow, headline, intro, sectors, visitors, more } = visitorRegister;
  const pages = [visitors.slice(0, ROWS_PER_PAGE), visitors.slice(ROWS_PER_PAGE)];

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-28 lg:h-[880px] lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[520px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-[22px] max-w-[480px]">{intro}</BodyText>

          <ul className="mt-8 flex max-w-[480px] flex-wrap gap-x-3 gap-y-3.5">
            {sectors.map((sector) => (
              <li
                key={sector.label}
                className={cn("relative h-[42px] shrink-0 rounded-[6px] shadow-[0_4px_10px_rgb(61_41_20/0.12)]", paperColors[sector.color])}
                style={{ width: sector.width, rotate: `${sector.rotate}deg` }}
              >
                <Image src={tagDot} alt="" width={8} height={8} className="absolute top-[17px] left-3 size-2" />
                <span className="absolute top-[11px] left-7 font-inter text-sm leading-[17px] font-semibold whitespace-nowrap text-ink-warm">
                  {sector.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* the register: 700 × 680 from (640, 96), tilted 1° */}
        <div className="relative mt-16 lg:absolute lg:top-24 lg:left-[538.5px] lg:mt-0 lg:w-[700px]">
          <div className="origin-top-left rotate-1 rounded-[8px] bg-[#6b3f2a] px-4 pt-3.5 pb-3.5 shadow-[0_16px_34px_rgb(61_41_20/0.25)] lg:h-[680px]">
            <div className="grid rounded-[4px] bg-notepaper pb-4 sm:grid-cols-2 sm:pb-0 lg:h-[652px]">
              {pages.map((names, index) => (
                <div key={index} className={cn(index === 1 && "border-[#e2d6c3] max-sm:border-t-2 sm:border-l-2")}>
                  <RegisterPage visitors={names} from={index * ROWS_PER_PAGE + 1} />
                </div>
              ))}
            </div>
          </div>

          {/* the sticky note over the register's corner: 190 × 96 from (1180, 700), tilted -4° */}
          <div className="absolute -right-2 -bottom-14 lg:top-[604px] lg:right-auto lg:bottom-auto lg:left-[540px]">
            <Note color="yellow" rotate={-4} className="min-h-24 w-max min-w-[190px] origin-top-left px-5 pt-4 pb-3 shadow-[0_10px_24px_rgb(61_41_20/0.13)] drop-shadow-none">
              <p className={`${HANDWRITING} text-[26px] leading-[29px] font-bold whitespace-pre text-marker-navy`}>{more}</p>
            </Note>
            <Pin color="terracotta" className="-top-px left-[88px]" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default VisitorRegisterSection;
