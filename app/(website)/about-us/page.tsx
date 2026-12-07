import type { Metadata } from "next"
import AboutPage from "@/features/about/page/AboutPage"

export const metadata: Metadata = {
  title: "About Us | Creative Thinks Media, Advertising Agency in Noida",
  description:
    "Started over a cup of coffee on 16 August 2008, Creative Thinks Media is a full service advertising agency in Noida: 1800+ projects, 1000+ events and the motto of best or nothing.",
}

export default function AboutUs() {
  return <AboutPage />
}
