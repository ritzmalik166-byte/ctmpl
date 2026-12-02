import type { Metadata } from "next";
import { SignupView } from "@/features/auth/components/SignupView";

export const metadata: Metadata = {
    title: "Join the team | Creative Thinks Media",
};

export default function SignupPage() {
    return <SignupView />;
}
