"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Creative } from "../constants/creativePlayground.constants";

/** Wider than this (width / height), a creative is a page of a site (or a video of one): shown in a browser window. */
const WIDE = 1.6;

/**
 * A client's work in the case file's polaroid (fills the photo area it's put
 * in). A site screenshot or video fills a paper browser window; a
 * campaign picture fills the photo. A video plays (muted, looping) only while
 * its file is open (`open`).
 */
export function CreativeShot({ client, creative, open, sizes }: { client: string; creative: Creative; open: boolean; sizes: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (open) v.play().catch(() => {});
    else v.pause();
  }, [open]);

  const pic = creative.kind === "image" ? creative.src : creative.poster;
  const ratio = pic.width / pic.height;

  if (creative.kind === "image" && ratio < WIDE) {
    return <Image src={creative.src} alt={`${client}: ${creative.label}`} fill sizes={sizes} className="object-cover" />;
  }

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* the browser window */}
      <div className="flex min-h-0 grow flex-col overflow-hidden rounded-[2px]">
        <div className="flex aspect-[270/15] shrink-0 items-center gap-[2.2%] bg-[#efe4cf] px-[3%]">
          {["#d9694a", "#e8b44c", "#8fb59a"].map((c) => (
            <span key={c} className="aspect-square h-[42%] rounded-full" style={{ background: c }} />
          ))}
          <span className="ml-[3%] h-[44%] w-[46%] rounded-full bg-[#fbf6ec] shadow-[inset_0_0_0_1px_rgba(120,95,60,0.15)]" />
        </div>
        <div className="relative grow bg-[#1f1c19]">
          {creative.kind === "image" ? (
            <Image src={creative.src} alt={`${client}: ${creative.label}`} fill sizes={sizes} className="object-cover object-top" />
          ) : (
            <>
              <video
                ref={video}
                src={creative.src}
                poster={creative.poster.src}
                muted
                loop
                playsInline
                preload={open ? "metadata" : "none"}
                aria-label={`${client}: ${creative.label}`}
                className="absolute inset-0 size-full object-cover object-top"
              />
              <span className="absolute top-[7%] right-[3%] flex items-center gap-1 rounded-full bg-[#b96245] px-1.5 py-[2px] font-typewriter text-[7px] leading-none font-bold tracking-[1px] text-[#fbf3e6] uppercase shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                <span className="size-[5px] animate-pulse rounded-full bg-[#fbf3e6]" />
                Video
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Written on the polaroid under the work: the client's name, and the services we gave them. */
export function CreativeCaption({ client, services, className = "" }: { client: string; services: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-[3px] text-center ${className}`}>
      <p className="font-caveat text-[22px] leading-none font-bold text-[#33302d]">{client}</p>
      <p className="font-typewriter text-[8.5px] leading-[1.35] tracking-[1.2px] text-[#a17351] uppercase">{services}</p>
    </div>
  );
}
