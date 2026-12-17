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
  aiServicesCta,
  aiServicesFaq,
  aiServicesHero,
  aiServicesIntro,
  aiServicesMetadata,
  aiServicesOffer,
  aiServicesReasons,
} from "@/features/service-floor/constants/content/ai-services";

export const metadata: Metadata = aiServicesMetadata;

/** /services/ai-services: the shared service-floor sections only, with its own copy (navbar and footer come from the site layout). */
export default function AiServicesPage() {
  return (
    <>
      <HeroSection {...aiServicesHero} live={<CreativeScene alt={aiServicesHero.scene.alt} />} />
      <IntroSection {...aiServicesIntro} />
      <OfferSection {...aiServicesOffer} />
      <ReasonsSection {...aiServicesReasons} />
      <FaqSection {...aiServicesFaq} />
      <ElevatorSection current="ai-services" />
      <MeetingRoomSection eyebrow={floorLabel("ai-services")} {...aiServicesCta} />
    </>
  );
}
