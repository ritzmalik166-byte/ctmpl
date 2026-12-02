import type { Metadata } from "next";
import { fontVariables } from "@/config/fonts";
import { preferencesScript } from "@/features/dashboard/lib/preferences";
import "../(website)/globals.css";
import "@/features/dashboard/dashboard.css";

export const metadata: Metadata = {
    title: "Dashboard | Creative Thinks Media",
    robots: { index: false, follow: false },
};

// (admin) is its own root layout, like (website) and (auth).
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
    return (
        // suppressHydrationWarning: the preferences script adds the theme class / sidebar mode before React hydrates
        <html lang="en" className={`${fontVariables} h-full antialiased dark:scheme-dark`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
            </head>
            <body className="min-h-full bg-[#f6efe4] font-inter dark:bg-[#1c1a1d]">{children}</body>
        </html>
    );
}
