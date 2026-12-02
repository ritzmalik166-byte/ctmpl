"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Icon } from "../ui";

/**
 * Cover image thumbnail. Plain <img> on purpose: covers can live on this
 * server or on any https host (Azure, CDN), so next/image's host list
 * doesn't apply. Falls back to a paper placeholder if the image is missing.
 */
export function BlogThumb({ src, alt = "", className }: { src: string | null | undefined; alt?: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const broken = !src || failed === src;
  return (
    <span className={cn("relative block overflow-hidden bg-(color:--d-chip)", className)}>
      {broken ? (
        <span className="absolute inset-0 flex items-center justify-center bg-[repeating-linear-gradient(135deg,transparent_0_8px,var(--d-stripe)_8px_16px)] text-(--d-ink-3)">
          <Icon name="image" className="size-[40%] max-h-8 max-w-8" />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(src)} className="absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}
