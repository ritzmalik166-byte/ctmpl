import ClientWallSection from "@/features/home/components/ClientWall.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import VisitorRegisterSection from "../components/VisitorRegister.Section";
import KindWordsSection from "../components/KindWords.Section";
import HeroSection from "../components/Hero.Section";
import { clientsCta } from "../constants/clients.constants";

/**
 * /clients (Figma 316:747): the sections in Figma order. "02 · The reception wall"
 * is the homepage's client wall, reused as it is.
 */
function ClientsPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <ClientWallSection />
      <VisitorRegisterSection />
      <KindWordsSection />
      <MeetingRoomSection {...clientsCta} reveal="register" />
    </>
  );
}

export default ClientsPage;
