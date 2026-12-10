import type { Metadata } from "next";
import CareersPage from "@/features/careers/page/CareersPage";
import { careersMetadata } from "@/features/careers/constants/careers.constants";

export const metadata: Metadata = careersMetadata;

export default function Careers() {
  return <CareersPage />;
}
