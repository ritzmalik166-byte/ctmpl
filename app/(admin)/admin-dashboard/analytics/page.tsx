import type { Metadata } from "next";
import { Analytics } from "@/features/dashboard/components/analytics/Analytics";

export const metadata: Metadata = { title: "Website analytics | CTM Dashboard" };

export default function AnalyticsPage() {
    return <Analytics />;
}
