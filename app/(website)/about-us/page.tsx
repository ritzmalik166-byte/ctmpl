import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo/pageMetadata"
import { AboutPageSchema } from "@/components/website/seo/OrganizationSchema"
import AboutPage from "@/features/about/page/AboutPage"

export const metadata: Metadata = pageMetadata({
  path: "/about-us",
  title: "About - CTM Ad Production House, Company Profile",
  description:
    "We take pride in stating that Creative Thinks Media, as one of the top Ad production houses, We specialize in online promotion & Branding.",
  keywords: [
    "about Creative Thinks Media",
    "CTM company profile",
    "ad production house",
    "top ad production houses",
    "online promotion",
    "branding company",
    "Creative Thinks Media",
  ],
})

export default function AboutUs() {
  return (
    <>
      <AboutPageSchema />
      <AboutPage />
    </>
  )
}
