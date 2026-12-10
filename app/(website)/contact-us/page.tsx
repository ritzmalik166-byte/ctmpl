import type { Metadata } from "next";
import ContactPage from "@/features/contact/page/ContactPage";
import { contactMetadata } from "@/features/contact/constants/contact.constants";

export const metadata: Metadata = contactMetadata;

export default function ContactUs() {
  return <ContactPage />;
}
