import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import ReaderScene from "@/features/service-floor/scenes/Reader.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import PrintStory from "@/features/service-floor/stories/Print.Story";
import RatesSection from "@/features/service-floor/components/Rates.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  printFaq,
  printHero,
  printIntro,
  printMetadata,
  printOffer,
  printRates,
} from "@/features/service-floor/constants/content/print";

export const metadata: Metadata = printMetadata;

/** /services/newspaper-ad-services: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function NewspaperAdServicesPage() {
  return (
    <>
      <HeroSection {...printHero} bare live={<ReaderScene alt={printHero.scene.alt} />} />
      <IntroSection {...printIntro} />
      <OfferSection {...printOffer} />
      <PrintStory />
      <RatesSection {...printRates} />
      <FaqSection {...printFaq} />
      <ElevatorSection current="newspaper-ad-services" />
      <MeetingRoomSection eyebrow={floorLabel("newspaper-ad-services")} />
    </>
  );
}
