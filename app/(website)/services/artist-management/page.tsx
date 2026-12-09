import type { Metadata } from "next";
import HeroSection from "@/features/service-floor/components/Hero.Section";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import OfferSection from "@/features/service-floor/components/Offer.Section";
import ElevatorSection from "@/features/service-floor/components/Elevator.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import { floorLabel } from "@/features/service-floor/constants/floors";
import {
  artistManagementHero,
  artistManagementIntro,
  artistManagementMetadata,
  artistManagementOffer,
} from "@/features/service-floor/constants/content/artist-management";

export const metadata: Metadata = artistManagementMetadata;

/** /services/artist-management: the sections this floor uses, in Figma order (navbar and footer come from the site layout). */
export default function ArtistManagementPage() {
  return (
    <>
      <HeroSection {...artistManagementHero} />
      <IntroSection {...artistManagementIntro} />
      <OfferSection {...artistManagementOffer} />
      <ElevatorSection current="artist-management" />
      <MeetingRoomSection eyebrow={floorLabel("artist-management")} />
    </>
  );
}
