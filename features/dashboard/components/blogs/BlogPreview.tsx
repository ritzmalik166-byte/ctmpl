"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import { formatDate, htmlStats } from "../../lib/blogsApi";
import { Icon, type IconName } from "../ui";

export type PreviewData = {
  title: string;
  image: string | null;
  content: string;
  metaDescription: string;
  categoryName?: string | null;
  tags: string[];
  author?: string | null;
  date?: string | null;
};

type Device = "desktop" | "tablet" | "phone";
const DEVICES: { value: Device; label: string; icon: IconName; width: string }[] = [
  { value: "desktop", label: "Desktop", icon: "grid", width: "100%" },
  { value: "tablet", label: "Tablet", icon: "rows", width: "820px" },
  { value: "phone", label: "Phone", icon: "fileText", width: "390px" },
];

/** The story laid out the way a reader sees it on the website. */
function Article({ data }: { data: PreviewData }) {
  const { minutes } = htmlStats(data.content);
  const initials = (data.author ?? "CTM")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="min-h-screen bg-[#f6efe4] bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgba(120,90,60,0.035)_46px_92px)] font-inter text-[#2b2825]">
      <header className="sticky top-0 z-10 border-b-2 border-dashed border-[#eadfcd] bg-[#faf4ea]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-5">
          <span className="font-instrument text-[17px] font-bold tracking-[-0.3px]">Creative Thinks Media</span>
          <span className="font-typewriter text-[11px] font-bold tracking-[1.6px] text-[#67625e] uppercase">Blogs</span>
        </div>
      </header>

      <article className="mx-auto max-w-[780px] px-5 pt-10 pb-20 sm:pt-14">
        <p className="flex flex-wrap items-center gap-2 font-typewriter text-[11px] font-bold tracking-[1.6px] text-[#9d948c] uppercase">
          <span>Blogs</span>
          {data.categoryName && (
            <>
              <span aria-hidden="true">›</span>
              <span className="text-[#d16a42]">{data.categoryName}</span>
            </>
          )}
        </p>
        <h1 className="mt-3 font-instrument text-[32px] leading-[1.08] font-bold tracking-[-0.8px] sm:text-[46px]">{data.title || "Untitled story"}</h1>
        {data.metaDescription && <p className="mt-4 font-serif-roman text-[20px] leading-[1.4] text-[#67625e] sm:text-[22px]">{data.metaDescription}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-dashed border-[#eadfcd] py-3.5 text-[14px] text-[#67625e]">
          <span className="flex size-9 items-center justify-center rounded-md border-2 border-white bg-linear-to-br from-[#f2ded7] to-[#e9c9b8] font-instrument text-[13px] font-bold text-[#bc6544] shadow-[0_2px_4px_rgba(64,41,20,0.2)]">
            {initials}
          </span>
          <span className="font-semibold text-[#2b2825]">{data.author ?? "Creative Thinks Media"}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(data.date ?? new Date().toISOString())}</span>
          <span aria-hidden="true">·</span>
          <span>{minutes} min read</span>
        </div>

        {data.image && (
          <figure className="relative mt-8 rotate-[-0.5deg] bg-[#fffdf6] p-2.5 shadow-[0_14px_30px_-14px_rgba(64,41,20,0.45)]">
            <span aria-hidden="true" className="absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-[-3deg] bg-[#fffaf0]/75 shadow-[0_1px_2px_rgba(64,41,20,0.15)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={data.image} alt="" className="aspect-[16/9] w-full object-cover" />
          </figure>
        )}

        {data.content.trim() ? (
          // Rendered inside a sandboxed iframe: scripts and inline handlers can't run
          <div className="blog-prose mt-10" dangerouslySetInnerHTML={{ __html: data.content }} />
        ) : (
          <p className="mt-10 font-caveat text-[24px] text-[#9d948c]">The story is empty so far.</p>
        )}

        {data.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-[#eadfcd] pt-6">
            <span className="mr-1 font-typewriter text-[11px] font-bold tracking-[1.6px] text-[#9d948c] uppercase">Tags</span>
            {data.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-[#d9e6f5] px-3 py-1 text-[13px] font-semibold text-[#22466b]">
                {tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

/**
 * Renders the article into a sandboxed iframe (no scripts allowed) that uses
 * the dashboard's stylesheets and fonts, at desktop, tablet or phone width.
 */
export function BlogPreviewFrame({ data, actions, className }: { data: PreviewData; actions?: ReactNode; className?: string }) {
  const [device, setDevice] = useState<Device>("desktop");
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);

  // Build the iframe page from this page's stylesheets and font classes (light theme, like the website)
  useEffect(() => {
    const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map((el) => el.outerHTML).join("");
    const htmlClass = document.documentElement.className.replace(/\bdark\b/g, "").trim();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- needs the live document, so it's built after mount
    setSrcDoc(`<!doctype html><html lang="en" class="${htmlClass}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${styles}<base target="_blank"></head><body></body></html>`);
  }, []);

  useEffect(() => {
    if (!frame) return;
    const attach = () => {
      const doc = frame.contentDocument;
      if (doc?.body && doc.readyState !== "loading") setBody(doc.body);
    };
    attach();
    frame.addEventListener("load", attach);
    return () => frame.removeEventListener("load", attach);
  }, [frame, srcDoc]);

  const width = DEVICES.find((d) => d.value === device)!.width;

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div role="radiogroup" aria-label="Preview size" className="flex gap-1 rounded-full bg-(color:--d-chip) p-1">
          {DEVICES.map((d) => (
            <button
              key={d.value}
              type="button"
              role="radio"
              aria-checked={device === d.value}
              onClick={() => setDevice(d.value)}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition",
                device === d.value ? "bg-(color:--d-paper) text-(--d-ink) shadow-[0_1px_3px_var(--d-shadow)]" : "text-(--d-ink-3) hover:text-(--d-ink)",
                d.value === "tablet" && "max-md:hidden"
              )}
            >
              <Icon name={d.icon} className="size-4" />
              {d.label}
            </button>
          ))}
        </div>
        {actions}
      </div>

      <div className="flex min-h-0 flex-1 justify-center overflow-hidden rounded-md bg-(color:--d-chip)/60 p-0 sm:p-3">
        <div
          className={cn("h-full max-w-full overflow-hidden bg-white transition-[width] duration-300", device === "desktop" ? "rounded-[3px]" : "rounded-[22px] border-[6px] border-[#2b2825] shadow-[0_20px_40px_-18px_rgba(0,0,0,0.5)]")}
          style={{ width }}
        >
          {srcDoc && <iframe ref={setFrame} title="Blog preview" sandbox="allow-same-origin" srcDoc={srcDoc} className="block size-full border-0 bg-[#f6efe4]" />}
        </div>
      </div>
      {body && createPortal(<Article data={data} />, body)}
    </div>
  );
}
