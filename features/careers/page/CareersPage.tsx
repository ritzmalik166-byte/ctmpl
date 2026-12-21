import HeroSection from "../components/Hero.Section";
import OpenPositionsSection from "../components/OpenPositions.Section";
import ApplySection from "../components/Apply.Section";

/** /careers (Figma 316:1732): the sections in Figma order (no meeting-room CTA on this page). */
function CareersPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <OpenPositionsSection />
      <ApplySection />
    </>
  );
}

export default CareersPage;
