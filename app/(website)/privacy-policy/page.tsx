import type { Metadata } from "next";
import PrivacyPage from "@/features/privacy/page/PrivacyPage";
import { privacyMetadata } from "@/features/privacy/constants/privacy.constants";

export const metadata: Metadata = privacyMetadata;

export default function PrivacyPolicy() {
  return <PrivacyPage />;
}
