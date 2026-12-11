import type { Metadata } from "next";
import ServicePage from "@/features/service/page/ServicePage";

export const metadata: Metadata = {
  title: "Services | Creative Thinks Media, Advertising Agency in Noida",
  description:
    "Print, radio, production, web design and development, artist management, digital marketing and creative work: seven floors of conventional and digital marketing under one roof at Creative Thinks Media, Noida.",
};

export default function Service() {
  return <ServicePage />;
}
