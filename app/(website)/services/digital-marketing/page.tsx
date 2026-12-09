import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  digitalMarketingHero,
  digitalMarketingIntro,
  digitalMarketingMetadata,
  digitalMarketingOffer,
  digitalMarketingReasons,
} from "@/features/service-floor/constants/content/digital-marketing";

export const metadata: Metadata = digitalMarketingMetadata;

/** /services/digital-marketing: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function DigitalMarketingPage() {
  return (
    <>
      <HeroSection {...digitalMarketingHero} />
      <IntroSection {...digitalMarketingIntro} />
      <OfferSection {...digitalMarketingOffer} />
      <ReasonsSection {...digitalMarketingReasons} />
      <ElevatorSection current="digital-marketing" />
      <MeetingRoomSection eyebrow={floorLabel("digital-marketing")} />
    </>
  );
}
