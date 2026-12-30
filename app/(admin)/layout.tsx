import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/config/fonts";
import { preferencesScript } from "@/features/dashboard/lib/preferences";
import "../(website)/globals.css";
import "@/features/dashboard/dashboard.css";

export const metadata: Metadata = {
    title: "Dashboard | Creative Thinks Media",
    robots: { index: false, follow: false },
};

// edge to edge on phones: the tab bar pads itself for the home indicator
export const viewport: Viewport = { viewportFit: "cover" };

// (admin) is its own root layout, like (website) and (auth).
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
    return (
        // suppressHydrationWarning: the preferences script adds the theme class / sidebar mode before React hydrates
        <html lang="en" className={`${fontVariables} h-full antialiased dark:scheme-dark`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
            </head>
            <body className="min-h-full bg-[#faf9f7] font-inter dark:bg-[#0b0b0d]">{children}</body>
        </html>
    );
}
