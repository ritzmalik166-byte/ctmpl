import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import MarketerScene from "@/features/service-floor/scenes/Marketer.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import DigitalStory from "@/features/service-floor/stories/Digital.Story";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  digitalMarketingCta,
  digitalMarketingFaq,
  digitalMarketingHero,
  digitalMarketingIntro,
  digitalMarketingMetadata,
  digitalMarketingOffer,
  digitalMarketingReasons,
} from "@/features/service-floor/constants/content/digital-marketing";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = digitalMarketingMetadata;

/** /services/digital-marketing: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function DigitalMarketingPage() {
  return (
    <>
      <HeroSection {...digitalMarketingHero} bare live={<MarketerScene alt={digitalMarketingHero.scene.alt} />} />
      <IntroSection {...digitalMarketingIntro} />
      <OfferSection {...digitalMarketingOffer} />
      <DigitalStory />
      <ReasonsSection {...digitalMarketingReasons} />
      <FaqSection {...digitalMarketingFaq} />
      <ElevatorSection current="digital-marketing" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("digital-marketing")} {...digitalMarketingCta} />
    </>
  );
}
