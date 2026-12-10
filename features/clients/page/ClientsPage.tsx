import PageHero from "@/components/website/shared/PageHero";
import ClientWallSection from "@/features/home/components/ClientWall.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import VisitorRegisterSection from "../components/VisitorRegister.Section";
import KindWordsSection from "../components/KindWords.Section";
import { clientsCta, clientsHero } from "../constants/clients.constants";

/**
 * /clients (Figma 316:747): the sections in Figma order. "02 · The reception wall"
 * is the homepage's client wall, reused as it is.
 */
function ClientsPage() {
  return (
    <>
      <PageHero {...clientsHero} />
      <ClientWallSection />
      <VisitorRegisterSection />
      <KindWordsSection />
      <MeetingRoomSection {...clientsCta} />
    </>
  );
}

export default ClientsPage;
