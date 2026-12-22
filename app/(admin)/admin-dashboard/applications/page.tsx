import type { Metadata } from "next";
import { CareerApplications } from "@/features/dashboard/components/enquiries/CareerApplications";

export const metadata: Metadata = { title: "Career applications | CTM Dashboard" };

export default function ApplicationsPage() {
    return <CareerApplications />;
}
