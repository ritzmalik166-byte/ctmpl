import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import officeBackground from "@/public/images/website/home/hero/office-background-empty.png";
import ctmLogo from "@/public/images/website/brand/ctm-logo.png";

/**
 * The staff entrance: the empty office from the hero (window, clock, plant),
 * the letter pad on the bare wall to the left and the staff pass hanging from
 * the ceiling in front of the window. Below lg the pass hangs above the pad
 * (sm–lg, smaller) or is left out (phones), so the form comes first.
 */
export function AuthScene({ pad, pass }: { pad: ReactNode; pass?: ReactNode }) {
  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      {/* the office, pinned while the page scrolls */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-cream">
        <Image
          src={officeBackground}
          alt="The Creative Thinks Media office" title="The Creative Thinks Media office"
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-[78%_100%] lg:object-right-bottom"
        />
        {/* soften the wall behind the pad so the form reads well */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(252,239,230,0.72),rgba(252,239,230,0.5))] lg:bg-[linear-gradient(90deg,rgba(252,239,230,0.85)_0%,rgba(252,239,230,0.55)_38%,rgba(252,239,230,0)_62%)]" />
      </div>

      {/* z-20: on lg the staff pass is pulled up over this row (-mt-[150px]); keep the links above it */}
      <header className="site-container relative z-20 flex items-center justify-between gap-4 pt-5 sm:pt-7">
        <Link href="/" title="Creative Thinks Media" aria-label="Creative Thinks Media, home" className="shrink-0 cursor-pointer">
          <Image src={ctmLogo} alt="Creative Thinks Media" title="Creative Thinks Media" priority className="h-8 w-auto sm:h-10" sizes="160px" />
        </Link>
        <Link
          href="/" title="Back to website"
          className="group flex cursor-pointer items-center gap-2 rounded-full bg-[#fffdf6]/80 px-4 py-2 font-typewriter text-[11px] font-bold tracking-[1.6px] text-ink uppercase shadow-[0_4px_10px_rgba(64,41,20,0.12)] backdrop-blur-sm transition hover:text-[#d16a42]"
        >
          <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>
          Back to website
        </Link>
      </header>

      <main className="site-container grid items-start gap-6 pt-8 pb-16 sm:pt-10 lg:grid-cols-[minmax(0,540px)_1fr] lg:gap-10 lg:pt-14 xl:pt-16">
        {pass && (
          <div className="relative hidden h-[360px] sm:block lg:order-2 lg:sticky lg:top-0 lg:-mt-[150px] lg:h-[min(700px,100svh)]">
            {pass}
          </div>
        )}
        <div className="w-full max-w-[540px] justify-self-center lg:order-1 lg:justify-self-start">{pad}</div>
      </main>
    </div>
  );
}
