import PageHero from "@/components/website/shared/PageHero";
import PinboardSection from "@/features/home/components/Pinboard.Section";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import FeaturedNoteSection from "../components/FeaturedNote.Section";
import PaginationSection from "../components/Pagination.Section";
import { allNotes, blogCta, blogHero } from "../constants/blog.constants";

/**
 * /blog (Figma 316:1332): the sections in Figma order. "03 · All notes" is the
 * homepage's notice board, retitled.
 */
function BlogPage() {
  return (
    <>
      <PageHero {...blogHero} />
      <FeaturedNoteSection />
      <PinboardSection id="all-notes" {...allNotes} />
      <PaginationSection />
      <MeetingRoomSection {...blogCta} />
    </>
  );
}

export default BlogPage;
