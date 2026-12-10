import PageHero from "@/components/website/shared/PageHero";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import FilterSection from "../components/Filter.Section";
import DrawerSection from "../components/Drawer.Section";
import { RadioSpots, WorkGallery } from "../components/Drawer.Work";
import { filmDrawer, portfolioCta, portfolioHero, printDrawer, radioDrawer } from "../constants/portfolio.constants";

/** /portfolio (Figma 316:5): the sections in Figma order (navbar and footer come from the site layout). */
function PortfolioPage() {
  return (
    <>
      <PageHero {...portfolioHero} />
      <FilterSection />
      <DrawerSection drawer={printDrawer}>
        <WorkGallery samples={printDrawer.samples} />
      </DrawerSection>
      <DrawerSection drawer={radioDrawer}>
        <RadioSpots spots={radioDrawer.spots} />
      </DrawerSection>
      <DrawerSection drawer={filmDrawer}>
        <WorkGallery samples={filmDrawer.samples} />
      </DrawerSection>
      <MeetingRoomSection {...portfolioCta} />
    </>
  );
}

export default PortfolioPage;
