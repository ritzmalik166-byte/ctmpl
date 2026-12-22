import type { Metadata } from "next";
import RenderingHero from "@/features/service-floor/rendering/Rendering.Hero";
import IntroSection from "@/features/service-floor/components/Intro.Section";
import RenderingServices from "@/features/service-floor/rendering/Rendering.Services";
import RenderingMarketing from "@/features/service-floor/rendering/Rendering.Marketing";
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
  renderingReasons,
  renderingServices,
} from "@/features/service-floor/constants/content/3d-rendering-services";
import { FLOOR_MEETING_TYPE } from "@/features/service-floor/constants/type";

export const metadata: Metadata = renderingMetadata;

/** /services/3d-rendering-services (Figma CTM Radio file 3:2): its own hero, services and marketing sections (features/service-floor/rendering), then the shared service-floor sections with its copy (navbar and footer come from the site layout). */
export default function Rendering3dPage() {
  return (
    <>
      <RenderingHero {...renderingHero} />
      <IntroSection {...renderingIntro} />
      <RenderingServices {...renderingServices} />
      <RenderingMarketing {...renderingMarketing} />
      <ReasonsSection {...renderingReasons} />
      <FaqSection {...renderingFaq} />
      <ElevatorSection current="3d-rendering-services" />
      <MeetingRoomSection type={FLOOR_MEETING_TYPE} fullCard eyebrow={floorLabel("3d-rendering-services")} {...renderingCta} />
    </>
  );
}
