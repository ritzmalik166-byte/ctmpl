import type { Metadata } from "next";
import PodcastsPage from "@/features/podcasts/page/PodcastsPage";
import { podcastsMetadata } from "@/features/podcasts/constants/podcasts.constants";

export const metadata: Metadata = podcastsMetadata;

export default function Podcasts() {
  return <PodcastsPage />;
}
