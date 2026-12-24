"use client";

import { useState, useSyncExternalStore, type ComponentType, type SVGProps } from "react";
import { cn } from "@/lib/utils/cn";
import { IconFacebook, IconLink, IconLinkedIn, IconMail, IconShare, IconWhatsApp, IconX } from "./Icons";

type Network = "whatsapp" | "linkedin" | "facebook" | "x" | "email";

const NETWORKS: { key: Network; label: string; icon: ComponentType<SVGProps<SVGSVGElement>>; tint: string; href: (u: string, t: string) => string }[] = [
  { key: "whatsapp", label: "WhatsApp", icon: IconWhatsApp, tint: "hover:bg-[#25d366]", href: (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}` },
  { key: "linkedin", label: "LinkedIn", icon: IconLinkedIn, tint: "hover:bg-[#0a66c2]", href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { key: "facebook", label: "Facebook", icon: IconFacebook, tint: "hover:bg-[#1877f2]", href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { key: "x", label: "X (Twitter)", icon: IconX, tint: "hover:bg-[#111111]", href: (u, t) => `https://x.com/intent/post?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { key: "email", label: "Email", icon: IconMail, tint: "hover:bg-marker-navy", href: (u, t) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(`${t}\n\n${u}`)}` },
];

const noSubscribe = () => () => {};

/** Counts a share (fire and forget; sample posts have no record, which is fine). */
function countShare(slug: string, network: string) {
  fetch(`/api/blogs/${slug}/share`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ network }),
    keepalive: true,
  }).catch(() => {});
}

/**
 * Share buttons: WhatsApp, LinkedIn, Facebook, X, email, copy link, and the
 * phone's own share sheet where there is one. `rail`: the slim column beside
 * the article (desktop); `row`: the paper strip at the end of the story.
 */
export function ShareButtons({ url, title, slug, variant }: { url: string; title: string; slug: string; variant: "rail" | "row" }) {
  const [copied, setCopied] = useState(false);
  // the phone's own share sheet, where the browser has one (never on the server)
  const canNative = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      countShare(slug, "copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };
  const native = async () => {
    try {
      await navigator.share({ title, url });
      countShare(slug, "native");
    } catch {
      /* cancelled */
    }
  };

  const rail = variant === "rail";
  const button = cn(
    "group/share relative flex items-center justify-center rounded-full border-2 border-[#e3d6c1] bg-index-card text-marker-navy shadow-[0_3px_8px_rgb(61_41_20/0.12)] outline-none transition-[translate,rotate,background-color,color,border-color] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:-rotate-6 hover:border-transparent hover:text-white focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2",
    rail ? "size-11" : "size-11 sm:size-12",
  );
  const tip = "pointer-events-none absolute z-50 rounded-[3px] bg-ink-warm px-2 py-1 font-typewriter text-[10px] font-bold tracking-[1px] whitespace-nowrap text-white uppercase opacity-0 transition-opacity duration-200 group-hover/share:opacity-100 group-focus-visible/share:opacity-100";

  return (
    <ul className={cn("flex", rail ? "flex-col items-center gap-3" : "flex-wrap items-center gap-2.5 sm:gap-3")} data-share>
      {NETWORKS.map(({ key, label, icon: Icon, tint, href }) => (
        <li key={key} data-share-item>
          <a
            href={href(url, title)} title={`Share on ${label}`}
            target={key === "email" ? undefined : "_blank"}
            rel="noopener noreferrer"
            onClick={() => countShare(slug, key)}
            aria-label={`Share on ${label}`}
            className={cn(button, tint)}
          >
            <Icon className="size-[19px]" />
            <span className={cn(tip, rail ? "left-[calc(100%+10px)]" : "-top-8")}>{label}</span>
          </a>
        </li>
      ))}
      <li data-share-item>
        <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} className={cn(button, "cursor-pointer hover:bg-brand-red")}>
          <IconLink className="size-[19px]" />
          <span className={cn(tip, rail ? "left-[calc(100%+10px)]" : "-top-8", copied && "opacity-100")}>{copied ? "Copied!" : "Copy link"}</span>
        </button>
      </li>
      {canNative && (
        <li data-share-item className={rail ? "" : "sm:hidden"}>
          <button type="button" onClick={native} aria-label="More ways to share" className={cn(button, "cursor-pointer hover:bg-terracotta-deep")}>
            <IconShare className="size-[19px]" />
          </button>
        </li>
      )}
      <li aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
      </li>
    </ul>
  );
}
