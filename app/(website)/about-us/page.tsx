import type { Metadata } from "next"
import AboutPage from "@/features/about/page/AboutPage"

export const metadata: Metadata = {
  title: "About Us | Creative Thinks Media, Advertising Agency in Noida",
  description:
    "Founded over a cup of coffee in Noida on 16 August 2008, Creative Thinks Media is an integrated creative and media agency: 18+ years, 2000+ happy clients and 1000+ events.",
}

export default function AboutUs() {
  return <AboutPage />
}
