import Image from "next/image";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { Note, PaperWall, paperColors, Pin } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import tagDot from "@/public/images/website/about/tag-dot.svg";
import { visitorRegister } from "../constants/clients.constants";
import VisitorRegisterReveal from "./VisitorRegister.Reveal";

const ROWS_PER_PAGE = 14;

/**
 * One page of the register: the typed "No. / Visitor" heading, then a ruled line per visitor.
 * Hovering a line (mouse) runs a highlighter over the name and inks its number red.
 */
function RegisterPage({ visitors, from }: { visitors: readonly string[]; from: number }) {
  return (
    <div className="px-4 pt-[26px]">
      <p data-reg="page-head" className="flex gap-[17px] pl-2 font-typewriter text-[11px] leading-[12.4px] font-bold tracking-[1.2px] text-terracotta-deep">
        <span className="w-[23px]">NO.</span>
        <span>VISITOR</span>
      </p>
      <ol className="mt-[7.6px]">
        {visitors.map((name, index) => (
          <li key={name} data-reg="row" className="group flex h-[42px] items-end border-b border-[rgb(183_205_224/0.7)] pl-2">
            <span
              data-reg="no"
              className="mb-[11px] w-10 shrink-0 font-typewriter text-xs leading-[13.5px] font-bold text-[#9a8f80] transition-colors duration-300 group-hover:text-brand-red"
            >
              {String(from + index).padStart(3, "0")}
            </span>
            <span className="relative min-w-0">
              {/* the highlighter, swiped across on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-x-[-4px] top-[38%] bottom-[8%] origin-left -skew-x-12 scale-x-0 rounded-[3px] bg-[rgb(255_214_92/0.75)] transition-transform duration-400 ease-[cubic-bezier(.7,0,.2,1)] pointer-fine:group-hover:scale-x-100"
              />
              <span
                data-reg="name"
                className={`${HANDWRITING} relative block truncate text-2xl leading-[30.2px] font-bold text-marker-navy transition-transform duration-300 pointer-fine:group-hover:translate-x-1`}
              >
                {name}
              </span>
            </span>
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
 * note pinned over its corner ("…and 200+ more brands"). Animated by
 * VisitorRegister.Reveal: the tags are hung up, the register opened and signed with the scroll.
 */
function VisitorRegisterSection() {
  const { eyebrow, headline, intro, sectors, visitors, more } = visitorRegister;
  const pages = [visitors.slice(0, ROWS_PER_PAGE), visitors.slice(ROWS_PER_PAGE)];

  return (
    <VisitorRegisterReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-28 lg:h-[calc(880px*var(--hs))] lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[calc(520px*var(--hs))]">
          <Eyebrow data-reg="label">{eyebrow}</Eyebrow>
          <SectionHeading data-reg="heading" headline={headline} />
          <BodyText data-reg="intro" className="mt-[22px] max-w-[calc(480px*var(--hs))]">{intro}</BodyText>

          <ul className="mt-8 flex max-w-[calc(480px*var(--hs))] flex-wrap gap-x-3 gap-y-3.5">
            {sectors.map((sector) => (
              <li
                key={sector.label}
                data-reg="tag"
                className={cn(
                  "group relative h-[42px] shrink-0 rounded-[6px] shadow-[0_4px_10px_rgb(61_41_20/0.12)] transition-shadow duration-300 pointer-fine:hover:shadow-[0_10px_18px_rgb(61_41_20/0.2)]",
                  paperColors[sector.color],
                )}
                style={{ width: sector.width, rotate: `${sector.rotate}deg` }}
              >
                <Image
                  src={tagDot}
                  alt=""
                  width={8}
                  height={8}
                  className="absolute top-[17px] left-3 size-2 transition-transform duration-300 pointer-fine:group-hover:scale-150"
                />
                <span className="absolute top-[11px] left-7 font-inter text-sm leading-[17px] font-semibold whitespace-nowrap text-ink-warm">
                  {sector.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* the register: 700 × 680 from (640, 96), tilted 1° */}
        <div data-reg="book" className="relative mt-16 wide-zoom lg:absolute lg:top-24 lg:left-[538.5px] lg:mt-0 lg:w-[700px]">
          <div className="origin-top-left rotate-1 rounded-[8px] bg-[#6b3f2a] px-4 pt-3.5 pb-3.5 shadow-[0_16px_34px_rgb(61_41_20/0.25)] lg:h-[680px]">
            <div className="grid rounded-[4px] bg-notepaper pb-4 sm:grid-cols-2 sm:pb-0 lg:h-[652px]">
              {pages.map((names, index) => (
                <div
                  key={index}
                  {...(index === 1 ? { "data-reg": "cover" } : {})}
                  className={cn(index === 1 && "rounded-r-[4px] border-[#e2d6c3] bg-notepaper max-sm:border-t-2 sm:border-l-2")}
                >
                  <RegisterPage visitors={names} from={index * ROWS_PER_PAGE + 1} />
                </div>
              ))}
            </div>
          </div>

          {/* the fountain pen's nib, running along each line as its name is written (placed by the reveal) */}
          <span data-reg="nib" aria-hidden="true" className="pointer-events-none invisible absolute top-0 left-0 z-20 opacity-0">
            <svg width="34" height="40" viewBox="0 0 34 40" className="absolute -top-[36px] -left-[2px] drop-shadow-[2px_4px_3px_rgb(40_26_10/0.3)]">
              <path d="M2 38 L10 18 L30 2 L33 5 L18 26 Z" fill="#c9a24f" stroke="#7a5a26" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M2 38 L17 13" stroke="#7a5a26" strokeWidth="1" />
              <circle cx="16" cy="15" r="1.8" fill="#7a5a26" />
            </svg>
          </span>

          {/* the sticky note over the register's corner: 190 × 96 from (1180, 700), tilted -4° */}
          <div className="absolute -right-2 -bottom-14 lg:top-[604px] lg:right-auto lg:bottom-auto lg:left-[540px]">
            <Note
              data-reg="note"
              color="yellow"
              rotate={-4}
              className="group min-h-24 w-max min-w-[190px] origin-top-left px-5 pt-4 pb-3 shadow-[0_10px_24px_rgb(61_41_20/0.13)] drop-shadow-none transition-[translate,box-shadow] duration-300 pointer-fine:hover:-translate-y-1.5 pointer-fine:hover:shadow-[0_18px_30px_rgb(61_41_20/0.2)]"
            >
              <p className={`${HANDWRITING} text-[26px] leading-[29px] font-bold whitespace-pre text-marker-navy`}>{more}</p>
              {/* its corner lifting towards you on hover */}
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 size-0 rounded-tl-[6px] bg-[linear-gradient(135deg,#f3dc7a_45%,rgb(61_41_20/0.2)_50%,#efe6d6_56%)] transition-[width,height] duration-300 ease-out pointer-fine:group-hover:size-7"
              />
            </Note>
            <Pin data-reg="pin" color="terracotta" className="-top-px left-[88px]" />
          </div>
        </div>
      </Container>
    </VisitorRegisterReveal>
  );
}

export default VisitorRegisterSection;
