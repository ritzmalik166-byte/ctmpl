"use client";

import { useState, type CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils/cn";
import { footerContent } from "@/config/footer";
import instagramPage from "@/public/images/website/contact/social/instagram.webp";
import linkedinPage from "@/public/images/website/contact/social/linkedin.webp";
import youtubePage from "@/public/images/website/contact/social/youtube.webp";
import facebookPage from "@/public/images/website/contact/social/facebook.webp";
import xPage from "@/public/images/website/contact/social/x.webp";
import { findUs } from "../constants/contact.constants";

type Key = "instagram" | "linkedin" | "youtube" | "facebook" | "x";

/**
 * Our real pages, from phone screenshots (public/social-media, cropped to the
 * app and saved at 2× the phone's 222 px screen; LinkedIn and Facebook join two
 * screenshots into one longer feed). The viewer's own avatar and connections
 * were painted out of the LinkedIn one.
 */
const PAGES: Record<Key, StaticImageData> = { instagram: instagramPage, linkedin: linkedinPage, youtube: youtubePage, facebook: facebookPage, x: xPage };
/** The phone's screen under its status bar, in px. */
const SCREEN = { w: 222, h: 444 };

/** Each platform: its key, its brand colour (the pill on hover) and its icon. */
const PLATFORMS = findUs.social.map((item, i) => {
  const key = (["instagram", "linkedin", "youtube", "facebook", "x"] as const)[i];
  return {
    ...item,
    key,
    icon: footerContent.social[i].icon.src,
    brand: {
      instagram: "linear-gradient(45deg, #fdcb52, #fd5949 40%, #d6249f 70%, #285aeb)",
      linkedin: "#0a66c2",
      youtube: "#e62117",
      facebook: "#1877f2",
      x: "#141414",
    }[key],
  };
});

function Icon({ src, className }: { src: string; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block shrink-0 bg-current", className)} style={{ mask: `url(${src}) center / contain no-repeat`, WebkitMask: `url(${src}) center / contain no-repeat` } as CSSProperties} />;
}

/**
 * 04 · Find us: "Find us online". The pills open CTM's real accounts. On a
 * computer with a mouse (lg and up, a fine pointer that can hover), hovering
 * or focusing a pill fills it in the platform's colour, and a paper-cased
 * phone rises from the bottom of the section showing our account there
 * (Instagram, LinkedIn, YouTube, Facebook or X, from real screenshots),
 * scrolling slowly down it as if browsing. On touch screens, tablets
 * and phones there is no hover effect and no phone: the pills are plain links.
 */
function FindUsSocial() {
  const [active, setActive] = useState<number | null>(null);
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches;
  const shown = active ?? 0;

  return (
    <div onMouseLeave={() => setActive(null)}>
      <ul className="mt-[15px] flex flex-wrap gap-[3px] gap-y-2.5">
        {PLATFORMS.map((p, i) => (
          <li key={p.label}>
            <a
              href={p.href} title={p.label}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={(e) => e.pointerType === "mouse" && canHover() && setActive(i)}
              onFocus={() => canHover() && setActive(i)}
              onBlur={() => setActive(null)}
              data-on={active === i ? "" : undefined}
              className="group/pill relative flex h-10 w-(--w) items-center justify-center gap-1.5 overflow-hidden rounded-full border border-[#e2d6c3] bg-index-card font-inter text-[13px] leading-[15.7px] font-bold text-ink shadow-[0_3px_8px_rgb(61_41_20/0.08)] transition-[transform,color,box-shadow,border-color] duration-300 ease-out lg:pointer-fine:hover:-translate-y-1 lg:pointer-fine:hover:-rotate-2 lg:pointer-fine:hover:border-transparent lg:pointer-fine:hover:text-white lg:pointer-fine:hover:shadow-[0_10px_18px_rgb(61_41_20/0.22)] lg:pointer-fine:data-on:-translate-y-1 lg:pointer-fine:data-on:border-transparent lg:pointer-fine:data-on:text-white"
              style={{ "--w": `${p.width + 18}px` } as CSSProperties}
            >
              {/* the brand colour fills in from the bottom */}
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-300 ease-out lg:pointer-fine:group-hover/pill:scale-y-100 lg:pointer-fine:group-data-on/pill:scale-y-100"
                style={{ background: p.brand }}
              />
              <Icon src={p.icon} className="relative size-[13px]" />
              <span className="relative">{p.label}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      {/* the phone, rising from the bottom of the section (mouse and lg+ only) */}
      <div aria-hidden="true" className="relative mt-7 hidden h-[340px] lg:pointer-fine:block">
        <p
          className={cn(
            "absolute top-0 left-1 font-instrument text-[17px] font-bold text-marker-navy/70 transition-opacity duration-300",
            active === null ? "opacity-100" : "opacity-0",
          )}
        >
          ↑ Point at one to peek at our page
        </p>
        <div
          className={cn(
            "absolute top-0 left-[30px] w-[236px] transition-[translate,rotate,opacity] duration-500 ease-[cubic-bezier(.2,.9,.3,1.15)]",
            active === null ? "translate-y-[110%] rotate-6 opacity-0" : "translate-y-[18px] -rotate-3 opacity-100",
          )}
        >
          <div className="rounded-[34px] border-[3px] border-white bg-[#1f2230] p-[7px] shadow-[0_18px_34px_rgb(61_41_20/0.3)]">
            <div className="relative h-[470px] overflow-hidden rounded-[27px] bg-white font-inter text-[#141414]">
              {/* status bar and notch */}
              <div className="relative flex h-[26px] items-center justify-between px-5 text-[10px] font-bold">
                <span>9:41</span>
                <span className="absolute top-[6px] left-1/2 h-[16px] w-[70px] -translate-x-1/2 rounded-full bg-[#1f2230]" />
                <span className="tracking-[1px]">▮▮▮</span>
              </div>
              {PLATFORMS.map((p, i) => {
                const page = PAGES[p.key];
                const height = (page.height / page.width) * SCREEN.w;
                const scroll = Math.max(0, height - SCREEN.h);
                const on = i === shown && active !== null;
                return (
                  <div
                    key={p.key}
                    className={cn("absolute inset-x-0 top-[26px] bottom-0 overflow-hidden transition-opacity duration-300", i === shown ? "opacity-100" : "opacity-0")}
                  >
                    {/* the page, scrolled slowly down while you look at it, back to the top when you leave */}
                    <div
                      className="ease-[cubic-bezier(.45,0,.55,1)]"
                      style={{
                        translate: `0 ${on ? -scroll : 0}px`,
                        transitionProperty: "translate",
                        transitionDuration: on ? `${Math.max(2, scroll / 45)}s` : "0.4s",
                        transitionDelay: on ? "0.9s" : "0s",
                      }}
                    >
                      <Image src={page} alt={`Creative Thinks Media on ${p.label}`} title={`Creative Thinks Media on ${p.label}`} width={SCREEN.w} height={Math.round(height)} unoptimized className="block h-auto w-full" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/* a strip of tape holding it to the page */}
          <span className="absolute -top-2 left-[calc(50%-34px)] h-[18px] w-[68px] rotate-2 bg-[#f3e3b5]/85 shadow-[0_1px_2px_rgb(61_41_20/0.15)]" />
        </div>
      </div>
    </div>
  );
}

export default FindUsSocial;
