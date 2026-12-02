import type { Metadata } from "next";
import { Overview } from "@/features/dashboard/components/Overview";

export const metadata: Metadata = { title: "Overview | CTM Dashboard" };

export default function DashboardHomePage() {
    return <Overview />;
}
