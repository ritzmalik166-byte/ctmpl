import HeroSection from "../components/Hero.Section";
import AgencyRosterSection from "../components/AgencyRoster.Section";
import BuildingDirectorySection from "../components/BuildingDirectory.Section";
import WhyChooseUsSection from "../components/WhyChooseUs.Section";
import MeetingRoomSection from "../components/MeetingRoom.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import { servicesFaq } from "../constants/service.constants";

/** The Service page (Figma "Service · Desktop", 292:532): the inner sections, between the site's navbar and footer. */
function ServicePage() {
  return (
    <>
      <HeroSection />
      <AgencyRosterSection />
      <BuildingDirectorySection />
      <WhyChooseUsSection />
      <FaqSection {...servicesFaq} />
      <MeetingRoomSection />
    </>
  );
}

export default ServicePage;
