import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/website/layout/Navbar";
import Footer from "@/components/website/layout/Footer";
import SmoothScroll from "@/components/website/layout/SmoothScroll";
import VisitTracker from "@/components/website/layout/VisitTracker";
import { OrganizationSchema } from "@/components/website/seo/OrganizationSchema";
import { GatewaySessionScript } from "@/features/gateway/components/GatewaySessionScript";
import { websiteFontVariables } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { siteMetadata } from "@/lib/seo/pageMetadata";
import { earlyClicksScript } from "@/lib/visits/shared";
import "./globals.css";

export const metadata: Metadata = {
  ...siteMetadata,
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function WebsiteLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: GatewaySessionScript may mark <html> before React hydrates
    <html lang="en" className={`${websiteFontVariables} h-full antialiased`} suppressHydrationWarning>
      <head>
        <GatewaySessionScript />
        <script dangerouslySetInnerHTML={{ __html: earlyClicksScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <OrganizationSchema />
        <SmoothScroll />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
      </body>
    </html>
  );
}
