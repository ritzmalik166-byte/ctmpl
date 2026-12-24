import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import ServicePage from "@/features/service/page/ServicePage";

export const metadata: Metadata = pageMetadata({
  path: "/services",
  title: "What Does An Ad Agency Do - Our Services - CTM",
  description:
    "We have developed the perfect roster of integrated marketing and commercial advertisement services ranging from a set of conventional marketing.",
  keywords: [
    "what does an ad agency do",
    "ad agency services",
    "advertising services",
    "integrated marketing services",
    "commercial advertisement services",
    "conventional marketing",
    "Creative Thinks Media services",
  ],
});

export default function Service() {
  return <ServicePage />;
}
