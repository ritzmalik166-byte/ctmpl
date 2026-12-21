import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import HeroSection from "../components/Hero.Section";
import WorkStackSection from "../components/Work.Stack";
import WorkArchiveSection from "../components/Work.Archive";
import { portfolioCta } from "../constants/portfolio.constants";

/** /portfolio: the awards cabinet, the work by medium (folders that stack as you scroll), the full archive, then the CTA (navbar and footer come from the site layout). */
function PortfolioPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <WorkStackSection />
      <WorkArchiveSection />
      <MeetingRoomSection {...portfolioCta} />
    </>
  );
}

export default PortfolioPage;
