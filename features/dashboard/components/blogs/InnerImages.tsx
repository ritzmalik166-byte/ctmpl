"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import {
  IMAGE_ACCEPT,
  absoluteUrl,
  checkImageFile,
  deleteImage,
  formatBytes,
  listImages,
  uploadImage,
  type ImageStorage,
  type StoredImage,
} from "../../lib/blogsApi";
import { Icon, Spinner } from "../ui";
import { BlogThumb } from "./BlogThumb";

/**
 * Images that go inside the story. Uploaded straight away (they need a link),
 * each with its full link to copy, a button to drop it into the editor, and
 * delete for ones no blog uses.
 */
export function InnerImages({
  slug,
  storage,
  onStorageChange,
  onInsert,
  refreshKey,
  onNotify,
}: {
  slug: string;
  storage: ImageStorage;
  onStorageChange: (s: ImageStorage) => void;
  /** Puts the image into the editor at the cursor. */
  onInsert: (url: string, alt: string) => void;
  /** Bump to reload (e.g. after the editor's own image button uploaded one). */
  refreshKey: number;
  onNotify: (tone: "success" | "error", text: string) => void;
}) {
  const [images, setImages] = useState<StoredImage[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!slug) return setImages([]);
    setLoading(true);
    const result = await listImages(slug);
    setLoading(false);
    if (result.ok) setImages(result.images);
  }, [slug]);

  // Reload when the slug settles (typing a title changes it on every key) or on request
  useEffect(() => {
    const id = window.setTimeout(() => void load(), 500);
    return () => window.clearTimeout(id);
  }, [load, refreshKey]);

  const upload = async (files: File[]) => {
    if (!slug) return onNotify("error", "Add a title first. Images are filed under the blog's slug.");
    const valid = files.filter((file) => {
      const problem = checkImageFile(file);
      if (problem) onNotify("error", `${file.name}: ${problem}`);
      return !problem;
    });
    if (!valid.length) return;
    setUploading(valid.length);
    let done = 0;
    for (const file of valid) {
      const result = await uploadImage(file, slug, storage);
      if (result.ok) done++;
      else onNotify("error", `${file.name}: ${result.message}`);
      setUploading((n) => n - 1);
    }
    if (done) onNotify("success", done === 1 ? "Image uploaded. Copy its link or insert it into the story." : `${done} images uploaded.`);
    void load();
  };

  const copy = async (image: StoredImage) => {
    try {
      await navigator.clipboard.writeText(absoluteUrl(image.url));
      setCopied(image.url);
      window.setTimeout(() => setCopied((c) => (c === image.url ? null : c)), 1600);
    } catch {
      onNotify("error", "Couldn't copy. Select the link and copy it by hand.");
    }
  };

  const remove = async (image: StoredImage) => {
    setDeleting(image.url);
    const result = await deleteImage(image.url);
    setDeleting(null);
    if (!result.ok) return onNotify("error", result.message);
    setImages((list) => list?.filter((i) => i.url !== image.url) ?? null);
    onNotify("success", "Image deleted.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.05em] text-(--d-ink-2) uppercase">Upload to</span>
        <div role="radiogroup" aria-label="Story image storage" className="flex gap-1 rounded-full bg-(color:--d-chip) p-1">
          {(["server", "cloud"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={storage === s}
              onClick={() => onStorageChange(s)}
              className={cn(
                "flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold transition",
                storage === s ? "bg-(color:--d-paper) text-(--d-ink) shadow-[0_1px_3px_var(--d-shadow)]" : "text-(--d-ink-3) hover:text-(--d-ink)"
              )}
            >
              <Icon name={s === "server" ? "server" : "cloud"} className="size-3.5" />
              {s === "server" ? "Server" : "Azure"}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!slug || uploading > 0}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload([...e.dataTransfer.files]);
        }}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-md border-2 border-dashed px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
          dragging ? "border-(--d-accent) bg-(color:--d-hover)" : "border-(--d-line) bg-(color:--d-paper-2) hover:border-(--d-accent)"
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(color:--d-paper) text-(--d-accent) shadow-[0_3px_8px_-3px_var(--d-shadow)]">
          {uploading ? <Spinner /> : <Icon name="upload" className="size-[18px]" />}
        </span>
        <span className="min-w-0">
          <span className="block text-[14px] font-semibold text-(--d-ink)">
            {uploading ? `Uploading ${uploading} image${uploading > 1 ? "s" : ""}…` : slug ? "Upload story images" : "Add a title first"}
          </span>
          <span className="block tabular-nums text-[11px] text-(--d-ink-3)">JPG / WEBP · max 600 KB each · you can pick several</span>
        </span>
      </button>

      {loading && !images ? (
        <p className="flex items-center gap-2 text-[13px] text-(--d-ink-3)">
          <Spinner /> Looking for this blog&apos;s images…
        </p>
      ) : images && images.length > 0 ? (
        <ul className="space-y-2.5">
          {images.map((image) => {
            const link = absoluteUrl(image.url);
            const isCover = image.usedBy?.as === "cover";
            return (
              <li key={image.url} className="flex gap-3 rounded-md border border-(--d-line) bg-(color:--d-paper-2)/60 p-2">
                <BlogThumb src={image.url} className="size-16 shrink-0 rounded" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="min-w-0 truncate text-[12.5px] font-semibold text-(--d-ink)" title={image.name}>
                      {image.name}
                    </p>
                    {image.usedBy && (
                      <span
                        className={cn(
                          "shrink-0 rounded px-1.5 py-px text-[9px] font-semibold tracking-[0.05em] uppercase",
                          isCover ? "bg-[#fffaeb] text-[#b54708] dark:bg-[#f79009]/12 dark:text-[#fdb022]" : "bg-[#ecfdf3] text-[#067647] dark:bg-[#17b26a]/12 dark:text-[#47cd89]"
                        )}
                      >
                        {isCover ? "Banner" : "In story"}
                      </span>
                    )}
                    <span className="ml-auto shrink-0 tabular-nums text-[10px] text-(--d-ink-3)">
                      {image.storage === "cloud" ? "☁ " : ""}
                      {formatBytes(image.size)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate tabular-nums text-[11px] text-(--d-ink-3)" title={link}>
                    {link}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void copy(image)}
                      className="flex h-7 cursor-pointer items-center gap-1 rounded-full bg-(color:--d-paper) px-2.5 text-[12px] font-bold text-(--d-ink-2) shadow-[inset_0_0_0_1px_var(--d-line)] transition hover:text-(--d-accent)"
                    >
                      <Icon name={copied === image.url ? "check" : "copy"} className={cn("size-3.5", copied === image.url && "text-[#17b26a]")} />
                      {copied === image.url ? "Copied" : "Copy link"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onInsert(link, image.name.replace(/-[a-z0-9]{10,}\.\w+$/, "").replace(/-/g, " "))}
                      className="flex h-7 cursor-pointer items-center gap-1 rounded-full bg-(color:--d-accent) px-2.5 text-[12px] font-bold text-white transition hover:brightness-110"
                    >
                      <Icon name="plus" className="size-3.5" /> Insert
                    </button>
                    {!image.usedBy && (
                      <button
                        type="button"
                        onClick={() => void remove(image)}
                        disabled={deleting === image.url}
                        aria-label={`Delete ${image.name}`}
                        title="Delete this image"
                        className="ml-auto flex size-7 cursor-pointer items-center justify-center rounded-full text-(--d-ink-3) transition hover:bg-[#f04438]/10 hover:text-[#f04438]"
                      >
                        {deleting === image.url ? <Spinner className="size-3" /> : <Icon name="trash" className="size-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[13px] text-(--d-ink-3)">{slug ? "No images uploaded for this blog yet." : "Images are filed under the blog's slug."}</p>
      )}
      <p className="text-[11.5px] leading-snug text-(--d-ink-3)">Server images get your site&apos;s full link (domain + path). Images used as the banner or inside a story can&apos;t be deleted here.</p>

      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) void upload(files);
        }}
      />
    </div>
  );
}
