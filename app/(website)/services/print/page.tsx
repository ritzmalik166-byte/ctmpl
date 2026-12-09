import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import RatesSection from "@/features/service-floor/components/Rates.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  printHero,
  printIntro,
  printMetadata,
  printOffer,
  printRates,
} from "@/features/service-floor/constants/content/print";

export const metadata: Metadata = printMetadata;

/** /services/print: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function PrintPage() {
  return (
    <>
      <HeroSection {...printHero} />
      <IntroSection {...printIntro} />
      <OfferSection {...printOffer} />
      <RatesSection {...printRates} />
      <ElevatorSection current="print" />
      <MeetingRoomSection eyebrow={floorLabel("print")} />
    </>
  );
}
