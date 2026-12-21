import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { inTray } from "../constants/blog.constants";
import InTrayDesk from "./InTray.Desk";
import InTrayReveal from "./InTray.Reveal";

/**
 * 05 · The in-tray: the newsletter sign-up beside a wire in-tray of letters.
 * A demo for now: nothing is sent (see InTray.Desk). Entrance: InTray.Reveal.
 */
function InTraySection() {
  return (
    <InTrayReveal className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:pt-[94px] lg:pb-[110px]`}>
        <InTrayDesk
          header={
            <>
              <Eyebrow data-head="label">{inTray.eyebrow}</Eyebrow>
              <SectionHeading data-head="heading" headline={inTray.headline} />
              <BodyText data-head="lead" className="mt-5 max-w-[calc(520px*var(--hs))]">
                {inTray.lead}
              </BodyText>
            </>
          }
        />
      </Container>
    </InTrayReveal>
  );
}

export default InTraySection;
