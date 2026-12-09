import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import RatesSection from "@/features/service-floor/components/Rates.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  radioHero,
  radioIntro,
  radioMetadata,
  radioOffer,
  radioRates,
  radioReasons,
} from "@/features/service-floor/constants/content/radio";

export const metadata: Metadata = radioMetadata;

/** /services/radio: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function RadioPage() {
  return (
    <>
      <HeroSection {...radioHero} />
      <IntroSection {...radioIntro} />
      <OfferSection {...radioOffer} />
      <ReasonsSection {...radioReasons} />
      <RatesSection {...radioRates} />
      <ElevatorSection current="radio" />
      <MeetingRoomSection eyebrow={floorLabel("radio")} />
    </>
  );
}
