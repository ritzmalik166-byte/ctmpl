import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import RadioScene from "@/features/service-floor/scenes/Radio.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import RadioStory from "@/features/service-floor/stories/Radio.Story";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import RatesSection from "@/features/service-floor/components/Rates.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  radioFaq,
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
      <HeroSection {...radioHero} live={<RadioScene alt={radioHero.scene.alt} />} />
      <IntroSection {...radioIntro} />
      <OfferSection {...radioOffer} />
      <RadioStory />
      <ReasonsSection {...radioReasons} />
      <RatesSection {...radioRates} />
      <FaqSection {...radioFaq} />
      <ElevatorSection current="radio" />
      <MeetingRoomSection eyebrow={floorLabel("radio")} />
    </>
  );
}
