import { Suspense } from "react";
import { requireActiveUser } from "@/lib/auth/currentUser";
import { DashboardShell } from "@/features/dashboard/components/DashboardShell";

/**
 * Second check after proxy.ts: reads the session from the database, so a user
 * who was deactivated a moment ago is sent away even with a valid token.
 */
async function SessionShell({ children }: { children: React.ReactNode }) {
    const user = await requireActiveUser();
    return (
        <DashboardShell user={{ id: user.id, name: user.name, email: user.email, number: user.number, role: user.role, isActive: user.isActive }}>
            {children}
        </DashboardShell>
    );
}

function ShellLoading() {
    return (
        <div className="flex min-h-svh items-center justify-center gap-3 text-sm text-[#67625e] dark:text-[#c2b9ac]">
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-[#d16a42] border-r-transparent" />
            Loading dashboard…
        </div>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    // cookies() makes this request-time data, so it streams in behind a Suspense boundary
    return (
        <Suspense fallback={<ShellLoading />}>
            <SessionShell>{children}</SessionShell>
        </Suspense>
    );
}
