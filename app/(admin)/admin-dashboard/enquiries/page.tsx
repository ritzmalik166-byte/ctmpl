import type { Metadata } from "next";
import { ContactEnquiries } from "@/features/dashboard/components/enquiries/ContactEnquiries";

export const metadata: Metadata = { title: "Contact enquiries | CTM Dashboard" };

export default function EnquiriesPage() {
    return <ContactEnquiries />;
}
