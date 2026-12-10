import Image from "next/image";
import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import arjun from "@/public/images/website/careers/arjun.webp";
import { applySlip } from "../constants/careers.constants";

/** Typed values are navy (INK); the select and the upload hint stay placeholder grey (HINT). */
const INK = "text-marker-navy";
const HINT = "text-[#9aa6b5]";

const FIELD = cn(
  "block h-12 w-full rounded-[6px] border border-[#e2d6c3] bg-white px-3.5 text-xl leading-[25.2px] font-bold outline-none",
  "placeholder:text-[#9aa6b5] focus-visible:border-terracotta-deep",
  HANDWRITING,
);

function Field({ label, htmlFor, className, children }: { label: string; htmlFor: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block font-typewriter text-[11px] leading-[12.4px] font-bold tracking-[1.2px] text-terracotta-deep uppercase">
        {label}
      </label>
      <div className="mt-[5.6px]">{children}</div>
    </div>
  );
}

/**
 * 03 · Apply (Figma 316:1872): "Did not see your role?" with Arjun on the
 * left, and the application slip taped up on the right.
 * The form is not wired to a backend yet: it only collects the fields.
 */
function ApplySection() {
  const { eyebrow, headline, intro, title, fields, submit } = applySlip;

  return (
    <section id="apply" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-14 pt-20 pb-24 lg:h-[860px] lg:flex-row lg:justify-between lg:gap-0 lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[520px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} />
          <BodyText className="mt-6 max-w-[480px]">{intro}</BodyText>
          <Image
            src={arjun}
            alt="Arjun, a paper-craft CTM team member in a rust blazer, holding a CV."
            sizes="286px"
            className="mx-auto mt-12 h-[420px] w-[286px] lg:mx-0 lg:mt-[49px] lg:ml-[68.5px]"
          />
        </div>

        {/* the slip: 618 × 642 from (720, 96), tilted -0.8° */}
        <form
          action="#"
          className="relative w-full max-w-[618px] self-center rounded-[6px] bg-notepaper px-6 pt-9 pb-10 shadow-[0_10px_24px_rgb(61_41_20/0.13)] sm:px-10 lg:mt-0.5 lg:h-[642px] lg:w-[618px] lg:self-start lg:pb-0"
          style={{ rotate: "-0.8deg" }}
        >
          <Tape width={90} rotate={3} className="-top-2.5 left-[270px] origin-top-left max-sm:left-[calc(50%-45px)]" />
          <p className="font-typewriter text-[13px] leading-[14.6px] font-bold tracking-[1.6px] text-terracotta-deep uppercase">{title}</p>

          <div className="mt-[23px] grid gap-x-5 gap-y-5 sm:grid-cols-[250px_268px]">
            <Field label={fields.name.label} htmlFor="apply-name">
              <input id="apply-name" name="name" autoComplete="name" required placeholder={fields.name.placeholder} className={cn(FIELD, INK)} />
            </Field>
            <Field label={fields.phone.label} htmlFor="apply-phone">
              <input id="apply-phone" name="phone" type="tel" autoComplete="tel" required placeholder={fields.phone.placeholder} className={cn(FIELD, INK)} />
            </Field>
            <Field label={fields.email.label} htmlFor="apply-email" className="sm:col-span-2">
              <input id="apply-email" name="email" type="email" autoComplete="email" required placeholder={fields.email.placeholder} className={cn(FIELD, INK)} />
            </Field>
            <Field label={fields.position.label} htmlFor="apply-position" className="sm:col-span-2">
              <div className="relative">
                <select id="apply-position" name="position" className={cn(FIELD, HINT, "appearance-none")} defaultValue={fields.position.options[0]}>
                  {fields.position.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-3 right-4 text-xl leading-6 text-[#9aa6b5]">▾</span>
              </div>
            </Field>
            <Field label={fields.cv.label} htmlFor="apply-cv" className="sm:col-span-2">
              <label htmlFor="apply-cv" className={cn(FIELD, HINT, "flex cursor-pointer items-center overflow-hidden whitespace-nowrap")}>
                {fields.cv.placeholder}
              </label>
              <input id="apply-cv" name="cv" type="file" accept=".pdf,.doc,.docx" className="sr-only" />
            </Field>
            <Field label={fields.note.label} htmlFor="apply-note" className="sm:col-span-2">
              <textarea id="apply-note" name="note" rows={3} placeholder={fields.note.placeholder} className={cn(FIELD, INK, "h-24 resize-none py-3")} />
            </Field>
          </div>

          <button
            type="submit"
            className="mt-[30px] flex h-11 w-full items-center justify-center rounded-full bg-linear-to-b from-[#d16a42] to-[#b95534] font-inter text-sm leading-[17px] font-bold text-white drop-shadow-[0_6px_7px_rgba(61,41,20,0.18)] transition-[scale] active:scale-[0.98]"
          >
            {submit}
          </button>
        </form>
      </Container>
    </section>
  );
}

export default ApplySection;
