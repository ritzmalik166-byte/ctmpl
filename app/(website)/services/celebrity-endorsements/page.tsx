import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import CelebrityScene from "@/features/service-floor/scenes/Celebrity.Scene";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ReasonsSection from "@/features/service-floor/components/Reasons.Section";
import FaqSection from "@/features/service-floor/components/Faq.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  celebrityEndorsementsCta,
  celebrityEndorsementsFaq,
  celebrityEndorsementsHero,
  celebrityEndorsementsIntro,
  celebrityEndorsementsMetadata,
  celebrityEndorsementsOffer,
  celebrityEndorsementsReasons,
} from "@/features/service-floor/constants/content/celebrity-endorsements";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = celebrityEndorsementsMetadata;

/** /services/celebrity-endorsements: the shared service-floor sections only, with its own copy (navbar and footer come from the site layout). */
export default function CelebrityEndorsementsPage() {
  return (
    <>
      <HeroSection {...celebrityEndorsementsHero} bare live={<CelebrityScene alt={celebrityEndorsementsHero.scene.alt} />} />
      <IntroSection {...celebrityEndorsementsIntro} />
      <OfferSection {...celebrityEndorsementsOffer} />
      <ReasonsSection {...celebrityEndorsementsReasons} />
      <FaqSection {...celebrityEndorsementsFaq} />
      <ElevatorSection current="celebrity-endorsements" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("celebrity-endorsements")} {...celebrityEndorsementsCta} />
    </>
  );
}
