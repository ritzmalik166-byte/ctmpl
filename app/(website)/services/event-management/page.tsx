import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  eventManagementHero,
  eventManagementIntro,
  eventManagementMetadata,
  eventManagementOffer,
} from "@/features/service-floor/constants/content/event-management";

export const metadata: Metadata = eventManagementMetadata;

/** /services/event-management: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function EventManagementPage() {
  return (
    <>
      <HeroSection {...eventManagementHero} />
      <IntroSection {...eventManagementIntro} />
      <OfferSection {...eventManagementOffer} />
      <ElevatorSection current="event-management" />
      <MeetingRoomSection eyebrow={floorLabel("event-management")} />
    </>
  );
}
