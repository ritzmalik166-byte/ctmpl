import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/features/auth/components/LoginView";
import { AuthScene } from "@/features/auth/components/AuthScene";
import { AuthPad } from "@/features/auth/components/AuthPad";
import { PaperLoader } from "@/components/ui/PaperLoader";

export const metadata: Metadata = {
    title: "Staff login | Creative Thinks Media",
};

/** Shown for the instant before the URL (?next, ?reason) is read on the client. */
function LoginFallback() {
    return (
        <AuthScene
            pad={
                <AuthPad>
                    <div className="flex min-h-[340px] items-center justify-center">
                        <PaperLoader />
                    </div>
                </AuthPad>
            }
        />
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginFallback />}>
            <LoginView />
        </Suspense>
    );
}
