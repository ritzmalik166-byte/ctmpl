import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import InfluencerScene from "@/features/service-floor/scenes/Influencer.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  influencerMarketingCta,
  influencerMarketingFaq,
  influencerMarketingHero,
  influencerMarketingIntro,
  influencerMarketingMetadata,
  influencerMarketingOffer,
  influencerMarketingReasons,
} from "@/features/service-floor/constants/content/influencer-marketing-agency";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = influencerMarketingMetadata;

/** /services/influencer-marketing-agency: the shared service-floor sections only, with its own copy (navbar and footer come from the site layout). */
export default function InfluencerMarketingPage() {
  return (
    <>
      <HeroSection {...influencerMarketingHero} bare live={<InfluencerScene alt={influencerMarketingHero.scene.alt} />} />
      <IntroSection {...influencerMarketingIntro} />
      <OfferSection {...influencerMarketingOffer} />
      <ReasonsSection {...influencerMarketingReasons} />
      <FaqSection {...influencerMarketingFaq} />
      <ElevatorSection current="influencer-marketing-agency" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("influencer-marketing-agency")} {...influencerMarketingCta} />
    </>
  );
}
