import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import DesignerScene from "@/features/service-floor/scenes/Designer.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import CreativeStory from "@/features/service-floor/stories/Creative.Story";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  creativeAgencyFaq,
  creativeAgencyHero,
  creativeAgencyIntro,
  creativeAgencyMetadata,
  creativeAgencyOffer,
  creativeAgencyReasons,
} from "@/features/service-floor/constants/content/creative-services";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = creativeAgencyMetadata;

/** /services/creative-services: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function CreativeAgencyPage() {
  return (
    <>
      <HeroSection {...creativeAgencyHero} bare live={<DesignerScene alt={creativeAgencyHero.scene.alt} />} />
      <IntroSection {...creativeAgencyIntro} />
      <OfferSection {...creativeAgencyOffer} />
      <CreativeStory />
      <ReasonsSection {...creativeAgencyReasons} />
      <FaqSection {...creativeAgencyFaq} />
      <ElevatorSection current="creative-services" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("creative-services")} />
    </>
  );
}
