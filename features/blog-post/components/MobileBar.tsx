"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { IconPhone, IconWhatsApp } from "./Icons";

const telHref = `tel:${siteConfig.contact.phone.replace(/[^+\d]/g, "")}`;

/**
 * Phones and tablets: a paper strip pinned to the bottom of the screen with
 * Call, WhatsApp and Enquire (jumps to the form). It slides up once the hero
 * is behind you, and steps aside while the form itself is on screen.
 */
export function MobileBar({ heroId, formId }: { heroId: string; formId: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bar.current;
    const hero = document.getElementById(heroId);
    const form = document.getElementById(formId);
    if (!el || !hero || !form) return;
    let pastHero = false;
    let formSeen = false;
    const sync = () => el.toggleAttribute("data-show", pastHero && !formSeen);
    const a = new IntersectionObserver(([e]) => ((pastHero = !e.isIntersecting && e.boundingClientRect.top < 0), sync()));
    const b = new IntersectionObserver(([e]) => ((formSeen = e.isIntersecting), sync()), { rootMargin: "0px 0px -20% 0px" });
    a.observe(hero);
    b.observe(form);
    return () => (a.disconnect(), b.disconnect());
  }, [heroId, formId]);

  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 font-typewriter text-[10.5px] font-bold tracking-[1px] uppercase outline-none focus-visible:bg-black/5";

  return (
    <div
      ref={bar}
      className="fixed inset-x-3 bottom-3 z-40 translate-y-[140%] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] data-show:translate-y-0 lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <nav aria-label="Contact us" className="flex overflow-hidden rounded-[14px] bg-index-card shadow-[0_10px_30px_rgb(61_41_20/0.3)] ring-1 ring-[#e3d6c1]">
        <a href={telHref} title="Call" className={`${item} text-marker-navy`}>
          <IconPhone className="size-5" />
          Call
        </a>
        <a href={siteConfig.contact.whatsappUrl} title="WhatsApp" target="_blank" rel="noopener noreferrer" className={`${item} border-x border-dashed border-[#e3d6c1] text-[#1e9e52]`}>
          <IconWhatsApp className="size-5" />
          WhatsApp
        </a>
        <a href={`#${formId}`} title="Enquire" className={`${item} bg-brand-red text-white`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20h4l11-11-4-4L4 16v4ZM13.5 6.5l4 4" />
          </svg>
          Enquire
        </a>
      </nav>
    </div>
  );
}
