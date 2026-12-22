import type { Metadata } from "next";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import HeroSection from "@/features/web-design/components/Hero.Section";
import BuildDeskSection from "@/features/web-design/components/BuildDesk.Section";
import DevicesSection from "@/features/web-design/components/Devices.Section";
import ToolboxSection from "@/features/web-design/components/Toolbox.Section";
import {
  webDesignCta,
  webDesignFaq,
  webDesignIntro,
  webDesignMetadata,
  webDesignOffer,
  webDesignReasons,
} from "@/features/web-design/constants/webDesign.constants";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = webDesignMetadata;

/**
 * /services/web-designing-and-development: floor 04. Its own scroll scenes
 * (web desk, build desk, devices, toolbox) sit between the shared service-floor
 * sections; navbar and footer come from the site layout.
 */
export default function WebDesigningAndDevelopmentPage() {
  return (
    <>
      <HeroSection />
      <IntroSection {...webDesignIntro} />
      <BuildDeskSection />
      <OfferSection {...webDesignOffer} />
      <DevicesSection />
      <ToolboxSection />
      <ReasonsSection {...webDesignReasons} />
      <FaqSection {...webDesignFaq} />
      <ElevatorSection current="web-designing-and-development" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("web-designing-and-development")} {...webDesignCta} />
    </>
  );
}
