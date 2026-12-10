import PageHero from "@/components/website/shared/PageHero";
import OpenPositionsSection from "../components/OpenPositions.Section";
import ApplySection from "../components/Apply.Section";
import { careersHero } from "../constants/careers.constants";

/** /careers (Figma 316:1732): the sections in Figma order (no meeting-room CTA on this page). */
function CareersPage() {
  return (
    <>
      <PageHero {...careersHero} />
      <OpenPositionsSection />
      <ApplySection />
    </>
  );
}

export default CareersPage;
