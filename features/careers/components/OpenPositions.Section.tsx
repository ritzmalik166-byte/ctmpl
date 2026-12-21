import Link from "next/link";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, paperColors, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { type Job, type JobBlock, openPositions } from "../constants/careers.constants";

const TYPED = "font-typewriter font-bold text-terracotta-deep uppercase";
const COPY = "font-inter text-[15.5px] leading-[23px] text-stone";

/** `aside`: the right-hand column, whose paragraphs are set a touch smaller (Figma 15.5/24). */
function Block({ block, aside = false }: { block: JobBlock; aside?: boolean }) {
  return (
    <div>
      <h4 className="text-lg leading-[22px] font-bold text-ink-warm">{block.heading}</h4>
      {block.paragraphs && (
        <div className={cn("mt-2 space-y-3 font-inter tracking-[-0.2px] text-stone", aside ? "text-[15.5px] leading-6" : "text-base leading-[25.5px]")}>
          {block.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      )}
      {block.bullets && (
        <ul className="mt-2.5 space-y-2">
          {block.bullets.map((text) => (
            <li key={text} className={cn("relative pl-5", COPY)}>
              <span aria-hidden="true" className="absolute top-2 left-0 size-2 rounded-full bg-terracotta-deep" />
              {text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A job brief on a taped-up card: what, where, the brief in two columns, then the facts and "Apply now". */
function JobCard({ job, apply }: { job: Job; apply: string }) {
  return (
    <article id={job.id} className="relative scroll-mt-24 rounded-[10px] bg-index-card px-6 pt-9 pb-[30px] shadow-[0_10px_24px_rgb(61_41_20/0.13)] sm:px-10">
      <Tape width={100} rotate={job.tape} className="-top-2.5 left-[calc(50%-60px)] origin-top-left" />

      <header className="relative pr-12">
        <p className={cn(TYPED, "text-[13px] leading-[14.6px] tracking-[1.4px] whitespace-pre-wrap")}>{job.meta}</p>
        <h3 className="mt-[11px] text-[24px] leading-[30px] font-bold whitespace-pre-wrap text-ink-warm sm:text-[28px] sm:leading-[34.2px]">{job.title}</h3>
        <span aria-hidden="true" className="absolute top-1 right-0 grid size-8 place-items-center rounded-full bg-terracotta-deep sm:-right-2 pb-0.5 font-inter text-lg leading-[22px] font-bold text-white">
          –
        </span>
      </header>

      <div className="mt-5 grid gap-8 border-t border-[#e2d6c3] pt-6 lg:grid-cols-[calc(560px*var(--hs))_calc(536px*var(--hs))] lg:justify-between lg:gap-0">
        <Block block={job.blocks[0]} />
        <Block block={job.blocks[1]} aside />
      </div>

      <footer className="mt-8 flex flex-col gap-6 border-t border-[#e2d6c3] pt-6 lg:flex-row lg:items-start lg:justify-between">
        <dl className="grid gap-5 sm:grid-cols-3 sm:gap-5 lg:w-[calc(880px*var(--hs))] lg:grid-cols-[repeat(3,calc(280px*var(--hs)))]">
          {job.facts.map((fact) => (
            <div key={fact.label}>
              <dt className={cn(TYPED, "text-[11px] leading-[12.4px] tracking-[1.2px]")}>{fact.label}</dt>
              <dd className="mt-[5.6px] font-inter text-[15px] leading-[18.2px] font-semibold text-ink-warm">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink href="#apply" variant="gradient" className="w-[150px] shrink-0 lg:mt-0.5">
          {apply}
        </ButtonLink>
      </footer>
    </article>
  );
}

/**
 * 02 · Open positions (Figma 316:1778): headline with a lead on the right, a
 * pinned paper tile per role (each links to its brief), then the job briefs.
 */
function OpenPositionsSection() {
  const { eyebrow, headline, intro, roles, apply, jobs } = openPositions;

  return (
    <section id="open-positions" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:pt-[94px] lg:pb-[110px]`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} />
          </div>
          <BodyText className="lg:mt-[46px] lg:w-[calc(538px*var(--hs))]">{intro}</BodyText>
        </div>

        <ul className="mt-14 grid gap-x-6 gap-y-8 md:grid-cols-3 lg:mt-[53px] lg:grid-cols-[repeat(3,calc(396px*var(--hs)))] lg:justify-between">
          {roles.map((role) => (
            <li key={role.title} className="relative wide-zoom lg:w-[396px]">
              <Link
                href={role.href}
                className={cn("block h-[120px] rounded-[4px] px-6 pt-5 shadow-[0_10px_24px_rgb(61_41_20/0.13)] transition-[translate] hover:-translate-y-0.5", paperColors[role.color])}
                style={{ rotate: `${role.rotate}deg` }}
              >
                <span className={cn(TYPED, "block text-xs leading-[13.5px] tracking-[1.2px]")}>{role.team}</span>
                <span className="mt-2 block text-2xl leading-[29.3px] font-bold text-ink-warm">{role.title}</span>
                <span className={`${HANDWRITING} mt-[7px] block text-[22px] leading-[27.7px] font-bold text-marker-navy`}>{role.count}</span>
              </Link>
              <Pin color="terracotta" className="-top-px left-[calc(50%-7px)]" />
            </li>
          ))}
        </ul>

        <div className="mt-16 space-y-[30px] lg:mt-[60px]">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} apply={apply} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default OpenPositionsSection;
