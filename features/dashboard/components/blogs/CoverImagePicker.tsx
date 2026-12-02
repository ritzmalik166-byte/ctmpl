"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { IMAGE_ACCEPT, checkImageFile, formatBytes, isLocalImage, uploadImage, type ImageStorage } from "../../lib/blogsApi";
import { Icon, Spinner, inputClass } from "../ui";
import { BlogThumb } from "./BlogThumb";

const STORAGES: { value: ImageStorage; label: string; icon: "server" | "cloud"; hint: string }[] = [
  { value: "server", label: "This server", icon: "server", hint: "Uploaded to public/blogs-images/<slug>/ when you save" },
  { value: "cloud", label: "Azure cloud", icon: "cloud", hint: "Uploaded to Azure now; the link fills in below" },
];

/** Object URL for a picked file, revoked when the file changes or the picker unmounts. */
export function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL only exists once created here
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return file ? url : null;
}

/**
 * Featured (banner) image.
 * - Server: the file is only previewed here; it's uploaded when the blog is
 *   saved, so abandoned drafts or wrong picks never reach the server.
 * - Cloud: uploaded to Azure straight away; the generated link fills the URL
 *   field (you can also paste a cloud link yourself).
 */
export function CoverImagePicker({
  value,
  onChange,
  pendingFile,
  onPendingChange,
  slug,
  storage,
  onStorageChange,
  error,
  onNotify,
}: {
  /** The saved / generated image URL. */
  value: string;
  onChange: (url: string) => void;
  /** Server mode: a picked file waiting for the blog to be saved. */
  pendingFile: File | null;
  onPendingChange: (file: File | null) => void;
  slug: string;
  storage: ImageStorage;
  onStorageChange: (s: ImageStorage) => void;
  error?: string;
  onNotify: (tone: "success" | "error", text: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingUrl = useObjectUrl(pendingFile);
  const preview = pendingUrl ?? (value || null);

  const take = async (file: File) => {
    const problem = checkImageFile(file);
    if (problem) return onNotify("error", problem);

    if (storage === "server") {
      onPendingChange(file); // uploaded on save
      return;
    }
    if (!slug) return onNotify("error", "Add a title first. Images are filed under the blog's slug.");
    setUploading(true);
    const result = await uploadImage(file, slug, "cloud");
    setUploading(false);
    if (!result.ok) return onNotify("error", result.message);
    onPendingChange(null);
    onChange(result.image.url);
    onNotify("success", "Banner uploaded to the cloud. The link is filled in.");
  };

  const pickStorage = (next: ImageStorage) => {
    if (next === storage) return;
    if (next === "cloud" && pendingFile) onPendingChange(null); // a server pick isn't uploaded yet
    onStorageChange(next);
  };

  const clear = () => {
    if (pendingFile) onPendingChange(null);
    else onChange("");
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 font-typewriter text-[11px] font-bold tracking-[1.4px] text-(--d-ink-2) uppercase">Store the banner on</p>
        <div role="radiogroup" aria-label="Banner storage" className="grid grid-cols-2 gap-1 rounded-lg bg-(color:--d-chip) p-1">
          {STORAGES.map((s) => (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={storage === s.value}
              title={s.hint}
              onClick={() => pickStorage(s.value)}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-2 text-[13px] font-semibold transition",
                storage === s.value ? "bg-(color:--d-paper) text-(--d-ink) shadow-[0_1px_3px_var(--d-shadow)]" : "text-(--d-ink-3) hover:text-(--d-ink)"
              )}
            >
              <Icon name={s.icon} className="size-4" />
              {s.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[12px] leading-snug text-(--d-ink-3)">
          {storage === "server" ? "Pick an image now; it's uploaded only when you save the blog." : "The image is uploaded to Azure right away and its link is filled in."}
        </p>
      </div>

      {preview ? (
        <div className="group relative overflow-hidden rounded-md shadow-[0_6px_14px_-6px_var(--d-shadow)] ring-4 ring-white dark:ring-[#3a353a]">
          <BlogThumb src={preview} alt="Banner preview" className="aspect-[16/10] w-full" />
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center gap-2 bg-black/45 text-sm font-semibold text-white">
              <Spinner /> Uploading…
            </span>
          )}
          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {pendingFile ? `Uploads when you save · ${formatBytes(pendingFile.size)}` : isLocalImage(value) ? "On this server" : "Cloud / external"}
          </span>
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-linear-to-t from-black/65 to-transparent p-2.5 pt-8 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 text-[12.5px] font-bold text-[#2b2825] shadow hover:bg-white disabled:opacity-60">
              <Icon name="upload" className="size-3.5" /> Change
            </button>
            <button type="button" onClick={clear} disabled={uploading} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 text-[12.5px] font-bold text-[#c7412f] shadow hover:bg-white disabled:opacity-60">
              <Icon name="close" className="size-3.5" /> {pendingFile && value ? "Undo" : "Remove"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading || (storage === "cloud" && !slug)}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void take(file);
          }}
          className={cn(
            "flex aspect-[16/10] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60",
            dragging ? "border-(--d-accent) bg-(color:--d-hover)" : error ? "border-[#e05a47] bg-[#e05a47]/5" : "border-(--d-line) bg-(color:--d-paper-2) hover:border-(--d-accent)"
          )}
        >
          {uploading ? (
            <Spinner className="size-6 text-(--d-accent)" />
          ) : (
            <span className="flex size-12 items-center justify-center rounded-full bg-(color:--d-paper) text-(--d-accent) shadow-[0_3px_8px_-3px_var(--d-shadow)]">
              <Icon name={storage === "cloud" ? "cloud" : "image"} />
            </span>
          )}
          <span className="text-[14px] font-semibold text-(--d-ink)">
            {uploading ? "Uploading to the cloud…" : storage === "cloud" && !slug ? "Add a title first" : "Drop the banner image or click to browse"}
          </span>
          <span className="font-typewriter text-[11px] text-(--d-ink-3)">JPG, JPEG or WEBP · max 600 KB · 1200×750 works well</span>
        </button>
      )}

      {storage === "cloud" && (
        <div>
          <label htmlFor="cover-url" className="mb-1.5 block font-typewriter text-[11px] font-bold tracking-[1.4px] text-(--d-ink-2) uppercase">
            Cloud image URL
          </label>
          <input
            id="cover-url"
            value={value}
            onChange={(e) => {
              onPendingChange(null);
              onChange(e.target.value.trim());
            }}
            placeholder="https://<account>.blob.core.windows.net/…"
            aria-invalid={Boolean(error)}
            className={cn(inputClass, "h-10 font-typewriter text-[12.5px]")}
          />
          <p className="mt-1.5 text-[12.5px] text-(--d-ink-3)">Fills in automatically after uploading, or paste a full cloud link.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] font-medium text-[#c7412f] dark:text-[#f08a78]">
          <Icon name="alert" className="size-3.5" />
          {error}
        </p>
      )}

      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void take(file);
        }}
      />
    </div>
  );
}
