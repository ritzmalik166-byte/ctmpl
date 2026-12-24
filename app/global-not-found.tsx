import type { Metadata } from "next";
import Navbar from "@/components/website/layout/Navbar";
import Footer from "@/components/website/layout/Footer";
import SmoothScroll from "@/components/website/layout/SmoothScroll";
import { websiteFontVariables } from "@/config/fonts";
import { NotFoundSection } from "@/features/not-found/NotFound.Section";
import { siteMetadata } from "@/lib/seo/pageMetadata";
import "./(website)/globals.css";

export const metadata: Metadata = {
  ...siteMetadata,
  title: "Page not found | Creative Thinks Media",
  description: "The page you are looking for does not exist.",
  robots: { index: false },
};

/**
 * The 404 for any address that matches no route at all. The app has three
 * root layouts (website, admin, auth), so this page brings its own document,
 * fonts and styles, and the website's navbar and footer.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${websiteFontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SmoothScroll />
        <Navbar />
        <main className="flex-1">
          <NotFoundSection />
        </main>
        <Footer />
      </body>
    </html>
  );
}
