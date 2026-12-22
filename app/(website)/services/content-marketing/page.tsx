import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import ContentScene from "@/features/service-floor/scenes/Content.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  contentMarketingCta,
  contentMarketingFaq,
  contentMarketingHero,
  contentMarketingIntro,
  contentMarketingMetadata,
  contentMarketingOffer,
  contentMarketingReasons,
} from "@/features/service-floor/constants/content/content-marketing";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = contentMarketingMetadata;

/** /services/content-marketing: the shared service-floor sections only, with its own copy (navbar and footer come from the site layout). */
export default function ContentMarketingPage() {
  return (
    <>
      <HeroSection {...contentMarketingHero} bare live={<ContentScene alt={contentMarketingHero.scene.alt} />} />
      <IntroSection {...contentMarketingIntro} />
      <OfferSection {...contentMarketingOffer} />
      <ReasonsSection {...contentMarketingReasons} />
      <FaqSection {...contentMarketingFaq} />
      <ElevatorSection current="content-marketing" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("content-marketing")} {...contentMarketingCta} />
    </>
  );
}
