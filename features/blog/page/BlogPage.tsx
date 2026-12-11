import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import HeroSection from "../components/Hero.Section";
import TickerSection from "../components/Ticker.Section";
import FeaturedSection from "../components/Featured.Section";
import BoardSection from "../components/Board.Section";
import CabinetSection from "../components/Cabinet.Section";
import InTraySection from "../components/InTray.Section";
import { blogCta } from "../constants/blog.constants";

/**
 * /blog: "The writers' room". Notes are typed at the desk (hero), fed out on
 * the ticker tape, clipped to the clipboard (latest), pinned up on the board
 * (every note, filter and search), filed in the cabinet (most read) and
 * posted to the in-tray (newsletter); the meeting room closes the page.
 */
function BlogPage() {
  return (
    <>
      <HeroSection />
      <TickerSection />
      <FeaturedSection />
      <BoardSection />
      <CabinetSection />
      <InTraySection />
      <MeetingRoomSection {...blogCta} />
    </>
  );
}

export default BlogPage;
