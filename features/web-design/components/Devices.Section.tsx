"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Container from "@/components/ui/Container";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import SectionHeader from "@/features/service-floor/components/SectionHeader";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { cn } from "@/lib/utils/cn";
import { devicesContent } from "../constants/webDesign.constants";
import MiniSite from "./MiniSite";
import PaperGrain from "./PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * 05 · Every screen: the same paper website on a laptop, a tablet and a phone,
 * cut from card and pinned to the wall, each with a handwritten note. As you
 * scroll in, the three slide up at their own pace and settle (the phone last,
 * in front), and the pages on their screens scroll.
 */
function DevicesSection() {
  const ref = useRef<HTMLElement>(null);
  const { eyebrow, headline, lead, notes } = devicesContent;
  const note = (device: (typeof notes)[number]["device"]) => notes.find((n) => n.device === device)!.text;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);
      const scrub = { trigger: q("[data-stage]")[0], start: "top bottom", end: "center 55%", scrub: 0.8 };

      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: scrub });
      tl.from(q("[data-device='laptop']"), { y: 90, rotation: -2 }, 0)
        .from(q("[data-device='tablet']"), { y: 180, rotation: 8 }, 0)
        .from(q("[data-device='phone']"), { y: 260, rotation: -12 }, 0)
        .from(q("[data-device-note]"), { autoAlpha: 0, y: 20, stagger: 0.15, duration: 0.4 }, 0.5);

      // the pages scroll on every screen while the section passes
      q("[data-device-site]").forEach((site) => {
        const screen = site.parentElement!;
        gsap.to(site, {
          y: () => -Math.max(0, site.offsetHeight - screen.offsetHeight),
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 30%", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="rose" />

      <Container className="relative pt-20 pb-24 lg:pt-[94px] lg:pb-[110px]">
        <SectionHeader eyebrow={eyebrow} headline={headline} lead={lead} />

        <div data-stage className="relative mx-auto mt-16 aspect-[1237/620] w-full max-w-(--container-site) max-md:aspect-[4/3.6] lg:mt-20">
          {/* laptop */}
          <div data-device="laptop" className="absolute top-0 left-0 w-[62%] max-md:w-[86%]">
            <div className="relative rounded-t-[2.2%_3.5%] bg-[#2f2a26] p-[2.2%] pb-[3%] shadow-[0_14px_26px_rgb(61_41_20/0.22)]">
              <Screen className="aspect-[16/10] rounded-[0.5%]">
                <MiniSite />
              </Screen>
              <span aria-hidden="true" className="absolute bottom-[0.8%] left-1/2 size-[0.8%] -translate-x-1/2 rounded-full bg-[#c9a472]" />
            </div>
            <div aria-hidden="true" className="relative -mx-[6%] h-4 rounded-b-[40%_100%] bg-[#d6c8ae] shadow-[0_8px_14px_rgb(61_41_20/0.2)] lg:h-6">
              <span className="absolute top-0 left-1/2 h-[45%] w-[16%] -translate-x-1/2 rounded-b-lg bg-[#c4b597]" />
            </div>
            <Tape width={90} rotate={-3} className="-top-2.5 left-[8%] z-10" />
            <HandNote data-device-note className="-top-12 right-[2%] max-md:hidden" arrow="down">
              {note("laptop")}
            </HandNote>
          </div>

          {/* tablet */}
          <div data-device="tablet" className="absolute top-[6%] right-[14%] w-[24%] rotate-2 max-md:hidden">
            <div className="rounded-[7%_7%_7%_7%/5%_5%_5%_5%] bg-[#3a3128] p-[5%] shadow-[0_14px_26px_rgb(61_41_20/0.22)]">
              <Screen className="aspect-[3/4] rounded-[2%]">
                <MiniSite />
              </Screen>
            </div>
            <Tape width={70} rotate={4} className="-top-2.5 left-[calc(50%-35px)] z-10" />
            <HandNote data-device-note className="top-[40%] -right-[58%] max-md:hidden" arrow="left">
              {note("tablet")}
            </HandNote>
          </div>

          {/* phone */}
          <div data-device="phone" className="absolute right-[4%] bottom-0 w-[13%] -rotate-3 max-md:right-[2%] max-md:w-[30%]">
            <div className="rounded-[16%/7.5%] bg-[#2a231d] p-[7%] shadow-[0_16px_28px_rgb(61_41_20/0.28)]">
              <Screen className="aspect-[9/18.5] rounded-[11%/5.5%]">
                <MiniSite layout="narrow" />
              </Screen>
            </div>
            <Tape width={56} rotate={-6} className="-top-2.5 left-[calc(50%-28px)] z-10" />
            <HandNote data-device-note className="-bottom-2 right-[112%] max-md:hidden" arrow="right">
              {note("phone")}
            </HandNote>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A device's screen: the page inside, free to scroll. */
function Screen({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden bg-notepaper", className)}>
      <div data-device-site className="will-change-transform">
        {children}
      </div>
      <PaperGrain className="opacity-25" />
    </div>
  );
}

/** A note scribbled on the wall beside a device, with a drawn arrow pointing at it. */
function HandNote({
  className,
  arrow,
  children,
  ...rest
}: {
  className?: string;
  arrow: "down" | "left" | "right";
  children: string;
  "data-device-note"?: boolean;
}) {
  const paths = {
    down: "M8 4 C 22 10, 30 22, 26 40 M19 33 L26 41 L33 33",
    left: "M40 20 C 28 10, 16 12, 4 20 M11 13 L3 20 L11 26",
    right: "M4 22 C 16 10, 28 10, 40 20 M33 13 L41 20 L33 27",
  };
  return (
    <div {...rest} className={cn("absolute flex w-[180px] items-center gap-1", arrow === "right" && "flex-row", arrow === "left" && "flex-row-reverse", className)}>
      <p className={cn("text-xl leading-6 font-bold text-marker-red max-sm:text-base max-sm:leading-5", HANDWRITING, arrow === "left" ? "text-left" : "text-right")}>{children}</p>
      <svg aria-hidden="true" viewBox="0 0 44 44" className="size-11 shrink-0 text-marker-red">
        <path d={paths[arrow]} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default DevicesSection;
