import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import ProductionScene from "@/features/service-floor/scenes/Production.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  renderingCta,
  renderingFaq,
  renderingHero,
  renderingIntro,
  renderingMarketing,
  renderingMetadata,
  renderingOffer,
  renderingReasons,
} from "@/features/service-floor/constants/content/3d-rendering-services";

export const metadata: Metadata = renderingMetadata;

/** /services/3d-rendering-services: the shared service-floor sections only, with its own copy (navbar and footer come from the site layout). */
export default function Rendering3dPage() {
  return (
    <>
      <HeroSection {...renderingHero} live={<ProductionScene alt={renderingHero.scene.alt} />} />
      <IntroSection {...renderingIntro} />
      <OfferSection {...renderingOffer} />
      <ReasonsSection {...renderingReasons} />
      <IntroSection {...renderingMarketing} />
      <FaqSection {...renderingFaq} />
      <ElevatorSection current="3d-rendering-services" />
      <MeetingRoomSection eyebrow={floorLabel("3d-rendering-services")} {...renderingCta} />
    </>
  );
}
