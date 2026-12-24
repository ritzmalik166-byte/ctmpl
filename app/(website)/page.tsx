import HomePage from "@/features/home/page/HomePage"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo/pageMetadata"
import Gateway from "@/features/gateway/components/Gateway"

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "Best Advertising Company in Delhi NCR | Creative Ad Agency | CTM Noida",
  description:
    "Best Advertising Agency - CTM is the Most Trusted Advertising Agency in Delhi NCR. Provides Advertising, SEO, Radio & Print Ads services Noida",
  keywords: [
    "best advertising company in Delhi NCR",
    "best advertising agency",
    "creative ad agency",
    "advertising agency in Noida",
    "advertising agency in Delhi NCR",
    "SEO services Noida",
    "radio ads",
    "print ads",
    "Creative Thinks Media",
    "CTM Noida",
  ],
})

export default function Home() {
  return (
    <>
      {/* the welcome gateway: home page only, once per browser session */}
      <Gateway />
      <HomePage />
    </>
  )
}