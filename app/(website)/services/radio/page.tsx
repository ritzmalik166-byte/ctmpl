import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import PodcastScene from "@/features/service-floor/scenes/Podcast.Scene";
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
  radioCta,
  radioFaq,
  radioHero,
  radioIntro,
  radioMetadata,
  radioOffer,
  radioPlanning,
  radioRates,
  radioReasons,
} from "@/features/service-floor/constants/content/radio";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = radioMetadata;

/** /services/radio: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function RadioPage() {
  return (
    <>
      <HeroSection {...radioHero} bare live={<PodcastScene alt={radioHero.scene.alt} />} />
      <IntroSection {...radioIntro} />
      <OfferSection {...radioOffer} />
      <RadioStory />
      <OfferSection {...radioPlanning} />
      <ReasonsSection {...radioReasons} />
      <RatesSection {...radioRates} />
      <FaqSection {...radioFaq} />
      <ElevatorSection current="radio" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("radio")} {...radioCta} />
    </>
  );
}
