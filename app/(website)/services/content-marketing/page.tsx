import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import CreativeScene from "@/features/service-floor/scenes/Creative.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  contentMarketingFaq,
  contentMarketingHero,
  contentMarketingIntro,
  contentMarketingMetadata,
  contentMarketingOffer,
  contentMarketingReasons,
} from "@/features/service-floor/constants/content/content-marketing";

export const metadata: Metadata = contentMarketingMetadata;

/** /services/content-marketing: the shared service-floor sections only, with placeholder content (navbar and footer come from the site layout). */
export default function ContentMarketingPage() {
  return (
    <>
      <HeroSection {...contentMarketingHero} live={<CreativeScene alt={contentMarketingHero.scene.alt} />} />
      <IntroSection {...contentMarketingIntro} />
      <OfferSection {...contentMarketingOffer} />
      <ReasonsSection {...contentMarketingReasons} />
      <FaqSection {...contentMarketingFaq} />
      <ElevatorSection current="content-marketing" />
      <MeetingRoomSection eyebrow={floorLabel("content-marketing")} />
    </>
  );
}
