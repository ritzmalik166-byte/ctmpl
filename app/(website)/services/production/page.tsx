import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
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
      <HeroSection {...productionHero} />
      <IntroSection {...productionIntro} />
      <OfferSection {...productionOffer} />
      <ReasonsSection {...productionReasons} />
      <ElevatorSection current="production" />
      <MeetingRoomSection eyebrow={floorLabel("production")} />
    </>
  );
}
