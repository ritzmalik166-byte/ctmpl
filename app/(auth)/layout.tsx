import type { Metadata } from "next";
import { fontVariables } from "@/config/fonts";
import "../(website)/globals.css";
import "@/features/auth/auth.css";

export const metadata: Metadata = {
    title: "Staff entrance | Creative Thinks Media",
    robots: { index: false, follow: false },
};

// (auth) is its own root layout (the website group has a separate one).
export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${fontVariables} h-full antialiased`}>
            <body className="min-h-full bg-cream">{children}</body>
        </html>
    );
}
