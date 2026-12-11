import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import ProductionScene from "@/features/service-floor/scenes/Production.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ProductionStory from "@/features/service-floor/stories/Production.Story";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  productionFaq,
  productionHero,
  productionIntro,
  productionMetadata,
  productionOffer,
  productionReasons,
} from "@/features/service-floor/constants/content/production";

export const metadata: Metadata = productionMetadata;

/** /services/production: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function ProductionPage() {
  return (
    <>
      <HeroSection {...productionHero} live={<ProductionScene alt={productionHero.scene.alt} />} />
      <IntroSection {...productionIntro} />
      <OfferSection {...productionOffer} />
      <ProductionStory />
      <ReasonsSection {...productionReasons} />
      <FaqSection {...productionFaq} />
      <ElevatorSection current="production" />
      <MeetingRoomSection eyebrow={floorLabel("production")} />
    </>
  );
}
