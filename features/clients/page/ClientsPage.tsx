import ClientWallSection from "@/features/home/components/ClientWall.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import VisitorRegisterSection from "../components/VisitorRegister.Section";
import TestimonialsSection from "@/features/about/components/Testimonials.Section";
import HeroSection from "../components/Hero.Section";
import { clientsCta, kindWords } from "../constants/clients.constants";

/**
 * /clients (Figma 316:747): the sections in Figma order. "02 · The reception wall"
 * is the homepage's client wall, reused as it is; "04 · Kind words" is the About page's testimonials.
 */
function ClientsPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <ClientWallSection />
      <VisitorRegisterSection />
      <TestimonialsSection {...kindWords} />
      <MeetingRoomSection {...clientsCta} reveal="register" />
    </>
  );
}

export default ClientsPage;
