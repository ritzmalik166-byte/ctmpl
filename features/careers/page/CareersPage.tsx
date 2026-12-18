import HeroSection from "../components/Hero.Section";
import OpenPositionsSection from "../components/OpenPositions.Section";
import ApplySection from "../components/Apply.Section";

/** /careers (Figma 316:1732): the sections in Figma order (no meeting-room CTA on this page). */
function CareersPage() {
  return (
    <>
      <HeroSection />
      <OpenPositionsSection />
      <ApplySection />
    </>
  );
}

export default CareersPage;
