import PageHero from "@/components/website/shared/PageHero";
import MeetingRoomSection from "@/features/service/components/MeetingRoom.Section";
import AboutPodcastSection from "../components/AboutPodcast.Section";
import EpisodesSection from "../components/Episodes.Section";
import TopicsSection from "../components/Topics.Section";
import { podcastsCta, podcastsHero } from "../constants/podcasts.constants";

/** /podcasts (Figma 316:2536): the sections in Figma order. */
function PodcastsPage() {
  return (
    <>
      <PageHero {...podcastsHero} />
      <AboutPodcastSection />
      <EpisodesSection />
      <TopicsSection />
      <MeetingRoomSection {...podcastsCta} />
    </>
  );
}

export default PodcastsPage;
