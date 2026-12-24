import type { Metadata } from "next";
import Link from "next/link";
import { AuthScene } from "@/features/auth/components/AuthScene";
import { AuthPad, PadHeading, RubberStamp } from "@/features/auth/components/AuthPad";
import { StaffPass } from "@/features/auth/components/StaffPass";
import { pendingCopy } from "@/features/auth/constants/auth.constants";

export const metadata: Metadata = {
    title: "Awaiting approval | Creative Thinks Media",
};

export default function PendingApprovalPage() {
    return (
        <AuthScene
            pass={
                <StaffPass
                    title="Staff pass"
                    color="#285f8e"
                    namePlaceholder="Almost there"
                    idLine="STATUS · AWAITING ADMIN"
                    stamps={[
                        { label: "Verified", tone: "green" },
                        { label: "Pending", tone: "red" },
                    ]}
                />
            }
            pad={
                <AuthPad>
                    <div role="status" className="auth-sheet-in relative">
                        <PadHeading eyebrow={pendingCopy.eyebrow} title={pendingCopy.title} intro={pendingCopy.message} />

                        {/* sticky note */}
                        <div className="relative mt-6 rotate-[-1.2deg] bg-[#fbe9a6] px-4 pt-4 pb-3 font-caveat text-[20px] leading-[1.15] font-bold text-[#4a3b17] shadow-[0_6px_10px_-4px_rgba(64,41,20,0.35)]">
                            <span
                                aria-hidden="true"
                                className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#fffaf0]/70"
                            />
                            ☕ {pendingCopy.hint}
                        </div>

                        <p className="mt-6 font-caveat text-[28px] leading-none font-bold text-[#3b3a6b]">{pendingCopy.signature}</p>

                        <div className="relative mt-20 grid gap-3 sm:grid-cols-2">
                            <RubberStamp className="-top-16 right-1 rotate-[-8deg] px-4 py-1.5 text-[18px] sm:text-[22px]">
                                Awaiting approval
                            </RubberStamp>
                            <Link
                                href="/" title={pendingCopy.back}
                                className="flex h-12 cursor-pointer items-center justify-center rounded-full bg-paper-cream font-inter text-[15px] font-bold text-ink-soft shadow-[inset_0_0_0_1.5px_#d16a42] transition hover:-translate-y-0.5"
                            >
                                {pendingCopy.back}
                            </Link>
                            <Link
                                href="/login" title={pendingCopy.login}
                                className="flex h-12 items-center justify-center rounded-full bg-[linear-gradient(100deg,#d16a42_50%,#b95534_50.3%)] font-inter text-[15px] font-bold text-white shadow-[0_6px_10px_rgba(64,41,20,0.25)] transition hover:-translate-y-0.5"
                            >
                                {pendingCopy.login}
                            </Link>
                        </div>
                    </div>
                </AuthPad>
            }
        />
    );
}
