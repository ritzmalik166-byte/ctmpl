import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import HeroSection from "../components/Hero.Section";
import TickerSection from "../components/Ticker.Section";
import FeaturedSection from "../components/Featured.Section";
import BoardSection from "../components/Board.Section";
import CabinetSection from "../components/Cabinet.Section";
import InTraySection from "../components/InTray.Section";
import { blogCta } from "../constants/blog.constants";
import { BLOG_BODY, BLOG_H2 } from "../constants/blog.type";
import { getBlogPosts } from "../lib/posts";
import { heroSearchResults } from "../lib/heroSearch";

/**
 * /blog: "The writers' room". A thinker searches our notes (hero), they're fed out on
 * the ticker tape, clipped to the clipboard (latest), pinned up on the board
 * (every note, filter and search), filed in the cabinet (most read) and
 * posted to the in-tray (newsletter); the meeting room closes the page.
 * The notes are the live posts from the database, newest first.
 */
async function BlogPage() {
  const posts = await getBlogPosts();
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection searches={heroSearchResults(posts)} />
      <TickerSection posts={posts.slice(0, 8)} />
      <FeaturedSection post={posts[0]} />
      <BoardSection posts={posts} />
      <CabinetSection posts={posts} />
      <InTraySection />
      <MeetingRoomSection {...blogCta} type={{ heading: BLOG_H2, body: BLOG_BODY }} />
    </>
  );
}

export default BlogPage;
