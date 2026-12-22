import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { CAREERS_H2, CAREERS_PARA } from "./careers.type";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { applySlip } from "../constants/careers.constants";
import ApplyResume from "./Apply.Resume";
import ApplyForm from "./Apply.Form";

/**
 * 03 · Apply (Figma 316:1872): "Did not see your role?" with a CV held out
 * on the left (animated, Apply.Resume), and the application slip taped up on
 * the right.
 * The slip is a client form (Apply.Form): checked, verified by a one-time code
 * and sent with the CV to /api/careers/apply.
 */
function ApplySection() {
  const { eyebrow, headline, intro, alt } = applySlip;

  return (
    <section id="apply" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="blue" />

      <Container className={`${DESKTOP_FIT} relative flex flex-col gap-14 pt-20 pb-24 lg:h-[calc(860px*var(--hs))] lg:flex-row lg:justify-between lg:gap-0 lg:pt-[94px] lg:pb-0`}>
        <div className="lg:w-[calc(520px*var(--hs))]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} type={CAREERS_H2} />
          <BodyText type={CAREERS_PARA} className="mt-6 max-w-[calc(480px*var(--hs))]">{intro}</BodyText>
          {/* the CV: desktop only (tablets and phones go straight from the copy to the slip) */}
          <div className="hidden lg:mt-8 lg:ml-[calc(40px*var(--hs))] lg:block lg:w-[calc(300px*var(--hs))]">
            <ApplyResume alt={alt} />
          </div>
        </div>

        {/* the slip: 618 × 642 from (720, 96), tilted -0.8° (grows when errors show) */}
        <ApplyForm />
      </Container>
    </section>
  );
}

export default ApplySection;
