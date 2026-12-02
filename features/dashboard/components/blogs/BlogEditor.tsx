"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/cn";
import {
  createBlog,
  deleteBlog,
  fetchBlog,
  fetchCategories,
  formatDate,
  htmlStats,
  slugify,
  timeAgo,
  updateBlog,
  type BlogPayload,
  type Category,
  type DashboardBlog,
  type ImageStorage,
} from "../../lib/blogsApi";
import { deleteImage, isLocalImage, replaceImage, uploadImage } from "../../lib/blogsApi";
import { useDashboardUser } from "../DashboardContext";
import { Button, Card, ConfirmDialog, Field, Icon, Panel, Spinner, Switch, Tape, Toast, buttonClasses, inputClass, useToast } from "../ui";
import { BLOGS_HOME, BlogStamps, editHref } from "./BlogManagement";
import { ChipInput } from "./ChipInput";
import { BlogPreviewFrame } from "./BlogPreview";
import { CoverImagePicker, useObjectUrl } from "./CoverImagePicker";
import { InnerImages } from "./InnerImages";
import { RichTextEditor } from "./RichTextEditor";

type Form = BlogPayload;
type Intent = "draft" | "publish" | "update" | "unpublish";
type Errors = Partial<Record<keyof Form | "body", string>>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STORAGE_KEY = "ctm-dash-image-storage";
const INNER_STORAGE_KEY = "ctm-dash-inner-image-storage";

const EMPTY: Form = {
  title: "",
  slug: "",
  content: "",
  image: "",
  metaTitle: "",
  metaDescription: "",
  metaKeywords: [],
  tags: [],
  category: null,
  isActive: true,
  blogStatus: "draft",
  isTrending: false,
};

function fromBlog(blog: DashboardBlog): Form {
  return {
    title: blog.title,
    slug: blog.slug,
    content: blog.content ?? "",
    image: blog.image,
    metaTitle: blog.metaTitle,
    metaDescription: blog.metaDescription,
    metaKeywords: blog.metaKeywords,
    tags: blog.tags.map((t) => ({ name: t.name, category: t.category?._id ?? null })),
    category: blog.category?._id ?? null,
    isActive: blog.isActive,
    blogStatus: blog.blogStatus,
    isTrending: blog.isTrending,
  };
}

/** Same rules as the API, so problems show up before the round trip. */
function validate(form: Form): Errors {
  const errors: Errors = {};
  if (form.title.trim().length < 3) errors.title = "Give the story a title (at least 3 characters).";
  if (!form.slug) errors.slug = "The slug is required.";
  else if (!SLUG_RE.test(form.slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only.";
  if (!htmlStats(form.content).words && !/<(img|iframe|video)\b/i.test(form.content)) errors.content = "Write the story before saving.";
  if (!form.image) errors.image = "Add a cover image: upload one or paste its URL.";
  if (!form.metaDescription.trim()) errors.metaDescription = "Add a short description for Google and social shares.";
  if (!form.metaKeywords.length) errors.metaKeywords = "Add at least one keyword.";
  return errors;
}

/** Only the fields that changed, so untouched HTML is never re-sent. */
function diff(form: Form, saved: Form): Partial<Form> {
  const changes: Partial<Form> = {};
  for (const key of Object.keys(form) as (keyof Form)[]) {
    if (JSON.stringify(form[key]) !== JSON.stringify(saved[key])) (changes as Record<string, unknown>)[key] = form[key];
  }
  return changes;
}

const noopSubscribe = () => () => {};
function useHost() {
  return useSyncExternalStore(noopSubscribe, () => window.location.host, () => "your-website");
}

function ChecklistItem({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-center gap-2 text-[13px]", done ? "text-(--d-ink-2)" : "text-(--d-ink-3)")}>
      <span className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px]", done ? "border-[#3e805f] bg-[#3e805f] text-white" : "border-(--d-ink-3)/50")}>
        {done && <Icon name="check" className="size-3" />}
      </span>
      <span className={cn(done && "line-through decoration-(--d-ink-3)/50")}>{children}</span>
    </li>
  );
}

/** Full-screen preview of what's in the editor right now (saved or not). */
function PreviewOverlay({ data, unsaved, onClose }: { data: React.ComponentProps<typeof BlogPreviewFrame>["data"]; unsaved: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Blog preview" className="dash-wall fixed inset-0 z-[70] flex flex-col p-3 animate-[rise-in_0.25s_ease-out] sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-typewriter text-[10.5px] font-bold tracking-[1.6px] text-(--d-ink-3) uppercase">Preview</p>
          <p className="truncate font-instrument text-[20px] leading-tight font-bold text-(--d-ink)">{data.title || "Untitled story"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {unsaved && <span className="hidden rounded-full bg-[#fbe9a6] px-3 py-1 text-[12px] font-bold text-[#5a4716] sm:inline">Showing unsaved changes</span>}
          <Button onClick={onClose} className="px-4">
            <Icon name="close" className="size-4" />
            Close
          </Button>
        </div>
      </div>
      <BlogPreviewFrame data={data} className="flex-1" />
    </div>
  );
}

/** Create / edit a blog: writing on the left, publishing, cover, organisation and SEO on the right. */
export function BlogEditor() {
  const params = useParams<{ id?: string }>();
  const blogId = params.id ?? null;
  const isNew = !blogId;
  const router = useRouter();
  const me = useDashboardUser();
  const host = useHost();
  const { toast, notify } = useToast();

  const [form, setForm] = useState<Form>(EMPTY);
  const [saved, setSaved] = useState<Form | null>(null);
  const [blog, setBlog] = useState<DashboardBlog | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">(isNew ? "ready" : "loading");
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState<Intent | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [storage, setStorage] = useState<ImageStorage>("server"); // banner
  const [innerStorage, setInnerStorage] = useState<ImageStorage>("server"); // story images
  const [pendingCover, setPendingCover] = useState<File | null>(null); // server banner, uploaded on save
  const [innerRefresh, setInnerRefresh] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const insertImageRef = useRef<((src: string, alt: string) => void) | null>(null);
  const pendingCoverUrl = useObjectUrl(pendingCover);
  const [categories, setCategories] = useState<Category[]>([]);
  const [notVerified, setNotVerified] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "leave" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const writingRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);

  /*
   * xl+: each column scrolls with the page until its bottom is on screen, then
   * stays put while the taller column keeps scrolling. Usually that's the
   * writing column sticking while the side panels scroll; with a very long
   * story it's the other way round. Sticky "top" = the smaller of "just under
   * the top bar" and "viewport height minus column height".
   */
  useEffect(() => {
    const columns = [writingRef.current, sideRef.current].filter((el): el is HTMLDivElement => Boolean(el));
    if (!columns.length) return;
    const TOP_BAR = 64 + 24; // top bar + breathing room
    const update = () => {
      for (const el of columns) el.style.setProperty("--stick-top", `${Math.min(TOP_BAR, window.innerHeight - el.offsetHeight - 24)}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    columns.forEach((el) => observer.observe(el));
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [status]);

  // Grow the title box with its text (Safari / Firefox lack field-sizing)
  useEffect(() => {
    const el = titleRef.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [form.title, status]);

  useEffect(() => {
    void fetchCategories().then((r) => r.ok && setCategories(r.categories));
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved storage choice after hydration
      if (isNew && localStorage.getItem(STORAGE_KEY) === "cloud") setStorage("cloud");
      if (localStorage.getItem(INNER_STORAGE_KEY) === "cloud") setInnerStorage("cloud");
    } catch {
      /* storage blocked */
    }
  }, [isNew]);

  useEffect(() => {
    if (!blogId) return;
    let cancelled = false;
    fetchBlog(blogId).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        const f = fromBlog(result.blog);
        setForm(f);
        setSaved(f);
        setBlog(result.blog);
        // a cloud / external banner opens in cloud mode so its URL is editable
        if (f.image && !isLocalImage(f.image)) setStorage("cloud");
        setStatus("ready");
      } else if (result.status === 404) setStatus("missing");
      else {
        setLoadError(result.message);
        setStatus("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [blogId, reloadKey]);

  const dirty = Boolean(pendingCover) || (saved ? JSON.stringify(form) !== JSON.stringify(saved) : JSON.stringify(form) !== JSON.stringify(EMPTY));

  // Closing the tab / reloading with unsaved work asks first
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const set = useCallback(<K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  }, []);

  const setTitle = (title: string) => {
    setForm((f) => ({ ...f, title, ...(slugTouched ? {} : { slug: slugify(title) }) }));
    setErrors((e) => ({ ...e, title: undefined, ...(slugTouched ? {} : { slug: undefined }) }));
  };

  const remember = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* not remembered */
    }
  };
  const pickStorage = (next: ImageStorage) => {
    setStorage(next);
    remember(STORAGE_KEY, next);
  };
  const pickInnerStorage = (next: ImageStorage) => {
    setInnerStorage(next);
    remember(INNER_STORAGE_KEY, next);
  };

  const showErrors = (next: Errors) => {
    setErrors(next);
    const first = (["title", "slug", "content", "image", "metaDescription", "metaKeywords", "metaTitle"] as const).find((k) => next[k]);
    if (first) document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const save = async (intent: Intent) => {
    if (saving) return;
    const payload: Form = {
      ...form,
      metaTitle: form.metaTitle.trim() || form.title.trim(),
      blogStatus: intent === "publish" ? "published" : intent === "draft" || intent === "unpublish" ? "draft" : form.blogStatus,
    };
    const problems = validate({ ...payload, image: payload.image || (pendingCover ? "pending-upload" : "") });
    if (Object.keys(problems).length) {
      showErrors(problems);
      notify("error", "A few things need fixing before saving.");
      return;
    }

    setSaving(intent);
    let baseline = saved;
    let freshUpload: string | null = null; // deleted again if the blog itself fails to save
    let bannerReplaced = false;

    // A banner picked for this server is uploaded only now, when the blog is saved
    if (pendingCover) {
      const old = saved?.image;
      let uploaded = old && isLocalImage(old) ? await replaceImage(pendingCover, old, "server", payload.slug) : null;
      if (uploaded && !uploaded.ok && (uploaded.code === "NOT_OUR_IMAGE" || uploaded.code === "NOT_FOUND")) uploaded = null;
      if (uploaded === null) {
        const added = await uploadImage(pendingCover, payload.slug, "server");
        if (added.ok) freshUpload = added.image.url;
        uploaded = added.ok ? { ...added, blogsUpdated: 0 } : added;
      }
      if (!uploaded.ok) {
        setSaving(null);
        showErrors({ image: uploaded.message });
        notify("error", uploaded.message);
        return;
      }
      payload.image = uploaded.image.url;
      // a replace already pointed the saved blog at the new file
      if (uploaded.blogsUpdated > 0 && saved) {
        bannerReplaced = true;
        baseline = { ...saved, image: uploaded.image.url };
        setSaved(baseline);
      }
      setForm((f) => ({ ...f, image: uploaded.image.url }));
      setPendingCover(null);
    }

    const result = isNew ? await createBlog(payload) : baseline && blogId ? await (async () => {
      const changes = diff(payload, baseline);
      if (!Object.keys(changes).length) return null;
      return updateBlog(blogId, changes);
    })() : null;
    setSaving(null);

    if (result && !result.ok && freshUpload) {
      // don't leave an orphan file behind; keep the pick so the next save retries
      void deleteImage(freshUpload);
      setForm((f) => ({ ...f, image: saved?.image ?? "" }));
      setPendingCover(pendingCover);
    }

    if (result === null) {
      notify("success", bannerReplaced ? "Banner updated." : "Everything's already saved.");
      return;
    }
    if (!result.ok) {
      if (result.code === "AUTHOR_NOT_VERIFIED") setNotVerified(true);
      if (result.errors) showErrors(result.errors as Errors);
      notify("error", result.message);
      return;
    }

    const next = fromBlog(result.blog);
    setForm(next);
    setSaved(next);
    setBlog(result.blog);
    setErrors({});
    const live = result.blog.blogStatus === "published" && result.blog.isActive;
    notify(
      "success",
      intent === "publish" ? (live ? "Published! It's live on the website." : "Published, but hidden until you switch it on.") : intent === "unpublish" ? "Moved back to drafts." : isNew ? "Draft saved." : "Changes saved."
    );
    if (isNew) router.replace(editHref(result.blog));
  };

  // Ctrl / Cmd + S saves
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        const published = saved?.blogStatus === "published";
        void saveRef.current(published ? "update" : "draft");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saved?.blogStatus]);

  const remove = async () => {
    if (!blogId) return;
    setDeleting(true);
    const result = await deleteBlog(blogId);
    setDeleting(false);
    if (!result.ok) {
      setConfirm(null);
      notify("error", result.message);
      return;
    }
    setSaved(form); // nothing left to warn about
    setPendingCover(null);
    router.push(BLOGS_HOME);
  };

  const goBack = () => (dirty ? setConfirm("leave") : router.push(BLOGS_HOME));

  /* ---------------- states before the form ---------------- */

  if (status === "loading") {
    return (
      <div className="space-y-6">
        <span className="block h-5 w-28 animate-pulse rounded bg-(color:--d-chip)" />
        <span className="block h-10 w-2/3 max-w-[460px] animate-pulse rounded bg-(color:--d-chip)" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <span className="block h-[560px] animate-pulse rounded bg-(color:--d-paper)" />
          <span className="hidden h-[560px] animate-pulse rounded bg-(color:--d-paper) xl:block" />
        </div>
      </div>
    );
  }

  if (status === "missing" || status === "error") {
    return (
      <div className="relative mx-auto mt-10 max-w-[520px] rotate-[-0.8deg] bg-[#f9d6cc] px-6 pt-7 pb-6 text-[#8f2a1c] shadow-[0_10px_18px_-8px_rgba(64,41,20,0.45)]">
        <Tape />
        <p className="font-caveat text-[26px] leading-tight font-bold">{status === "missing" ? "This story isn't on file." : loadError}</p>
        <p className="mt-1 font-caveat text-[20px]">{status === "missing" ? "It may have been deleted." : "Please try again."}</p>
        <div className="mt-4 flex gap-2">
          <Link href={BLOGS_HOME} className={buttonClasses("secondary", "sm")}>
            All blogs
          </Link>
          {status === "error" && (
            <Button size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- the form ---------------- */

  const savedStatus = saved?.blogStatus ?? "draft";
  const isPublished = savedStatus === "published";
  const canDelete = me.role === "admin" || !isPublished;
  const stats = htmlStats(form.content);
  const metaTitle = form.metaTitle || form.title;
  const categoryName = categories.find((c) => c.id === form.category)?.name;
  const checklist = [
    { done: form.title.trim().length >= 3, label: "A clear title" },
    { done: Boolean(form.image), label: "Cover image" },
    { done: stats.words >= 300, label: `300+ words (${stats.words.toLocaleString("en-IN")} so far)` },
    { done: form.metaDescription.trim().length >= 50, label: "Meta description" },
    { done: form.metaKeywords.length > 0, label: "SEO keywords" },
    { done: Boolean(form.category), label: "Category" },
  ];
  const ready = checklist.filter((c) => c.done).length;

  const saveState = saving ? (
    <span className="flex items-center gap-1.5 text-(--d-ink-2)">
      <Spinner className="size-3" /> Saving…
    </span>
  ) : dirty ? (
    <span className="flex items-center gap-1.5 text-[#b98b29] dark:text-[#e0bd6a]">
      <span className="size-2 rounded-full bg-current" /> Unsaved changes
    </span>
  ) : saved ? (
    <span className="flex items-center gap-1.5 text-[#3e805f] dark:text-[#6fc28d]">
      <Icon name="check" className="size-3.5" /> All changes saved
    </span>
  ) : (
    <span className="text-(--d-ink-3)">Not saved yet</span>
  );

  const actionButtons = (compact?: boolean) =>
    isPublished ? (
      <Button variant="primary" onClick={() => void save("update")} disabled={!!saving} className={cn(compact ? "flex-1" : "min-w-[150px]")}>
        {saving === "update" ? <Spinner /> : <Icon name="save" className="size-4" />}
        Update
      </Button>
    ) : (
      <>
        <Button onClick={() => void save("draft")} disabled={!!saving} className={cn(compact && "flex-1")}>
          {saving === "draft" ? <Spinner /> : <Icon name="save" className="size-4" />}
          Save draft
        </Button>
        <Button variant="primary" onClick={() => void save("publish")} disabled={!!saving} className={cn(compact ? "flex-1" : "min-w-[130px]")}>
          {saving === "publish" ? <Spinner /> : <Icon name="plane" className="size-4" />}
          Publish
        </Button>
      </>
    );

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {/* top row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={goBack} className="group flex cursor-pointer items-center gap-1.5 font-typewriter text-[11px] font-bold tracking-[1.6px] text-(--d-ink-2) uppercase hover:text-(--d-accent)">
          <Icon name="chevronLeft" className="size-4 transition-transform group-hover:-translate-x-0.5" />
          All blogs
        </button>
        <div className="flex items-center gap-4">
          <span className="text-[13px] font-semibold max-sm:hidden">{saveState}</span>
          <Button onClick={() => setPreviewOpen(true)} variant="ghost" className="px-3 shadow-[inset_0_0_0_1.5px_var(--d-line)]">
            <Icon name="eye" className="size-4" />
            Preview
          </Button>
          <div className="hidden items-center gap-2 lg:flex">{actionButtons()}</div>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-typewriter text-[11px] font-bold tracking-[1.6px] text-(--d-ink-3) uppercase">{isNew ? "New story" : "Editing story"}</p>
          <h1 className="mt-1 line-clamp-2 font-instrument text-[28px] leading-[1.1] font-bold tracking-[-0.5px] text-(--d-ink) sm:text-[34px]">{form.title.trim() || "Untitled story"}</h1>
        </div>
        {saved && <BlogStamps blog={saved} />}
      </div>

      {notVerified && (
        <div role="alert" className="flex items-start gap-3 rounded-[3px] border-2 border-dashed border-[#e05a47]/50 bg-(color:--d-paper) px-4 py-3">
          <Icon name="shield" className="mt-0.5 size-5 shrink-0 text-[#e05a47]" />
          <p className="text-[14px] leading-snug text-(--d-ink-2)">
            <b className="text-(--d-ink)">Your account can&apos;t post yet.</b> Blogs can only be saved by authors whose email <i>and</i> mobile number are verified. Ask an admin to check your account.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        {/* ---------------- writing (sticks on xl once its bottom is in view) ---------------- */}
        <div ref={writingRef} className="min-w-0 space-y-6 xl:sticky xl:top-(--stick-top)">
          <Card ledger className="pt-6 pr-5 pb-5 pl-11 sm:pr-7">
            <div id="field-title">
              <label htmlFor="blog-title" className="sr-only">
                Title
              </label>
              <textarea
                ref={titleRef}
                id="blog-title"
                rows={1}
                value={form.title}
                onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
                placeholder="Your headline goes here…"
                maxLength={200}
                aria-invalid={Boolean(errors.title)}
                className="block w-full resize-none overflow-hidden bg-transparent font-instrument text-[26px] leading-[1.15] font-bold text-(--d-ink) outline-none [field-sizing:content] placeholder:text-(--d-ink-3)/70 sm:text-[34px]"
              />
              {errors.title && <p className="mt-1 text-[13px] font-medium text-[#c7412f] dark:text-[#f08a78]">{errors.title}</p>}
            </div>

            <div id="field-slug" className="mt-4 border-t border-dashed border-(--d-line) pt-4">
              <Field label="URL slug" htmlFor="blog-slug" error={errors.slug} hint={`${host}/blogs/${form.slug || "your-slug"}`}>
                <div className="flex gap-2">
                  <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-md border border-(--d-line) bg-(color:--d-paper-2) focus-within:border-(--d-accent)">
                    <span className="shrink-0 border-r border-(--d-line) px-2.5 font-typewriter text-[12.5px] text-(--d-ink-3)">/blogs/</span>
                    <input
                      id="blog-slug"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-"));
                      }}
                      onBlur={() => set("slug", form.slug.replace(/^-+|-+$/g, ""))}
                      aria-invalid={Boolean(errors.slug)}
                      placeholder="your-blog-slug"
                      className="h-10 min-w-0 flex-1 bg-transparent px-2.5 font-typewriter text-[13.5px] text-(--d-ink) outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugTouched(false);
                      set("slug", slugify(form.title));
                    }}
                    title="Make the slug from the title"
                    aria-label="Make the slug from the title"
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-(--d-line) text-(--d-ink-2) transition hover:border-(--d-accent) hover:text-(--d-accent)"
                  >
                    <Icon name="refresh" className="size-4" />
                  </button>
                </div>
              </Field>
              {!isNew && saved && form.slug !== saved.slug && isPublished && (
                <p className="mt-2 flex items-start gap-1.5 text-[12.5px] text-[#a8852f] dark:text-[#e0bd6a]">
                  <Icon name="alert" className="mt-px size-3.5 shrink-0" />
                  Changing the slug of a published story changes its web address; old links to it will stop working.
                </p>
              )}
            </div>
          </Card>

          <div id="field-content">
            <RichTextEditor
              value={form.content}
              onChange={(html) => set("content", html)}
              slug={form.slug}
              storage={innerStorage}
              invalid={Boolean(errors.content)}
              onNotify={notify}
              onImageUploaded={() => setInnerRefresh((k) => k + 1)}
              insertRef={insertImageRef}
            />
            {errors.content && (
              <p role="alert" className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-[#c7412f] dark:text-[#f08a78]">
                <Icon name="alert" className="size-3.5" />
                {errors.content}
              </p>
            )}
          </div>
        </div>

        {/* ---------------- side panels ---------------- */}
        <div ref={sideRef} className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 xl:sticky xl:top-(--stick-top) xl:grid-cols-1">
          <Panel eyebrow="Publishing" title={isPublished ? "Published" : "Draft"} icon="plane" className="md:col-span-2 xl:col-span-1" actions={saved ? <BlogStamps blog={saved} compact /> : undefined}>
            <div className="space-y-4">
              <Switch
                checked={form.isActive}
                onChange={(v) => set("isActive", v)}
                label="Show on website"
                description={form.blogStatus === "published" || isPublished ? "Off hides it from the site without unpublishing." : "When published, it appears on the site right away."}
              />
              <Switch checked={form.isTrending} onChange={(v) => set("isTrending", v)} tone="brass" label="Trending" description="Feature it in the trending section." />

              <div className="rounded-md bg-(color:--d-paper-2) px-3.5 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-typewriter text-[10.5px] font-bold tracking-[1.4px] text-(--d-ink-2) uppercase">Ready to publish</span>
                  <span className={cn("font-typewriter text-[11px] font-bold", ready === checklist.length ? "text-[#3e805f] dark:text-[#6fc28d]" : "text-(--d-ink-3)")}>
                    {ready}/{checklist.length}
                  </span>
                </div>
                <div className="mb-3 h-1 rounded-full bg-(color:--d-chip)">
                  <div className="h-full rounded-full bg-[#3e805f] transition-[width] duration-500" style={{ width: `${(ready / checklist.length) * 100}%` }} />
                </div>
                <ul className="space-y-1.5">
                  {checklist.map((c) => (
                    <ChecklistItem key={c.label} done={c.done}>
                      {c.label}
                    </ChecklistItem>
                  ))}
                </ul>
              </div>

              {blog && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                  <div>
                    <dt className="text-(--d-ink-3)">Created</dt>
                    <dd className="font-semibold text-(--d-ink)">{formatDate(blog.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-(--d-ink-3)">Last saved</dt>
                    <dd className="font-semibold text-(--d-ink)" title={formatDate(blog.updatedAt)}>
                      {timeAgo(blog.updatedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-(--d-ink-3)">Views</dt>
                    <dd className="font-semibold text-(--d-ink) tabular-nums">
                      {blog.totalViews.toLocaleString("en-IN")} <span className="font-normal text-(--d-ink-3)">({blog.uniqueViews.toLocaleString("en-IN")} unique)</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-(--d-ink-3)">Published by</dt>
                    <dd className="truncate font-semibold text-(--d-ink)">{blog.publishedBy?.name ?? "—"}</dd>
                  </div>
                </dl>
              )}

              <div className="hidden flex-wrap gap-2 border-t-2 border-dashed border-(--d-line) pt-4 lg:flex [&>button]:flex-1">{actionButtons()}</div>

              {!isNew && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--d-rule) pt-3">
                  {isPublished ? (
                    <button type="button" onClick={() => void save("unpublish")} disabled={!!saving} className="cursor-pointer text-[13px] font-semibold text-(--d-ink-2) underline-offset-4 hover:text-(--d-ink) hover:underline disabled:opacity-50">
                      {saving === "unpublish" ? "Moving…" : "Move back to drafts"}
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setConfirm("delete")}
                    disabled={!canDelete}
                    title={canDelete ? "Delete this blog" : "Only admins can delete a published blog"}
                    className="flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[#c7412f] underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-(--d-ink-3) disabled:no-underline dark:text-[#f08a78]"
                  >
                    <Icon name="trash" className="size-3.5" />
                    Delete
                  </button>
                </div>
              )}
              {!canDelete && !isNew && <p className="-mt-2 text-right text-[11.5px] text-(--d-ink-3)">Only admins can delete published blogs.</p>}
            </div>
          </Panel>

          <div id="field-image">
            <Panel eyebrow="Banner" title="Featured image" icon="image">
              <CoverImagePicker
                value={form.image}
                onChange={(url) => set("image", url)}
                pendingFile={pendingCover}
                onPendingChange={(file) => {
                  setPendingCover(file);
                  if (file) setErrors((e) => ({ ...e, image: undefined }));
                }}
                slug={form.slug}
                storage={storage}
                onStorageChange={pickStorage}
                error={errors.image}
                onNotify={notify}
              />
            </Panel>
          </div>

          <Panel eyebrow="Inside the story" title="Story images" icon="copy">
            <InnerImages
              slug={form.slug}
              storage={innerStorage}
              onStorageChange={pickInnerStorage}
              onInsert={(url, alt) => insertImageRef.current?.(url, alt)}
              refreshKey={innerRefresh}
              onNotify={notify}
            />
          </Panel>

          <Panel eyebrow="Organise" title="Category & tags" icon="folder">
            <div className="space-y-4">
              <Field label="Category" htmlFor="blog-category" hint={categories.length ? undefined : "No categories yet. They'll appear here once added."}>
                <select id="blog-category" value={form.category ?? ""} onChange={(e) => set("category", e.target.value || null)} className={cn(inputClass, "h-11 cursor-pointer")}>
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.isActive ? "" : " (inactive)"}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tags" htmlFor="blog-tags" hint="Press Enter or comma after each tag.">
                <ChipInput
                  id="blog-tags"
                  tone="blue"
                  max={20}
                  values={form.tags.map((t) => t.name)}
                  onChange={(names) => set("tags", names.map((name) => form.tags.find((t) => t.name === name) ?? { name, category: null }))}
                  placeholder="e.g. branding, social media"
                />
              </Field>
            </div>
          </Panel>

          <Panel eyebrow="Search engines" title="SEO" icon="search" className="md:col-span-2 xl:col-span-1">
            <div className="space-y-4">
              <div id="field-metaTitle">
                <Field label="Meta title" htmlFor="meta-title" counter={{ value: metaTitle.length, max: 120, ideal: 60 }} error={errors.metaTitle} hint="Leave empty to use the blog title. Around 60 characters shows in full on Google.">
                  <input id="meta-title" value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} placeholder={form.title || "Meta title"} maxLength={120} className={cn(inputClass, "h-11")} />
                </Field>
              </div>
              <div id="field-metaDescription">
                <Field label="Meta description" htmlFor="meta-description" counter={{ value: form.metaDescription.length, max: 320, ideal: 160 }} error={errors.metaDescription} hint="One or two sentences that make people click. Aim for 120–160 characters.">
                  <textarea
                    id="meta-description"
                    rows={3}
                    value={form.metaDescription}
                    onChange={(e) => set("metaDescription", e.target.value)}
                    maxLength={320}
                    aria-invalid={Boolean(errors.metaDescription)}
                    placeholder="What will readers learn from this story?"
                    className={cn(inputClass, "resize-y py-2.5 leading-snug")}
                  />
                </Field>
              </div>
              <div id="field-metaKeywords">
                <Field label="Keywords" htmlFor="meta-keywords" error={errors.metaKeywords} hint="Press Enter or comma after each keyword.">
                  <ChipInput id="meta-keywords" values={form.metaKeywords} onChange={(v) => set("metaKeywords", v)} invalid={Boolean(errors.metaKeywords)} placeholder="e.g. digital marketing agency" />
                </Field>
              </div>

              {/* how it could look on Google */}
              <div>
                <p className="mb-1.5 font-typewriter text-[11px] font-bold tracking-[1.4px] text-(--d-ink-2) uppercase">Search preview</p>
                <div className="rounded-md border border-(--d-line) bg-white px-4 py-3.5 font-[arial,sans-serif] dark:bg-[#202124]">
                  <p className="flex items-center gap-2 text-[12px] text-[#4d5156] dark:text-[#bdc1c6]">
                    <span className="flex size-6 items-center justify-center rounded-full bg-[#f1f3f4] dark:bg-[#303134]">
                      <Icon name="globe" className="size-3.5" />
                    </span>
                    <span className="min-w-0 truncate">
                      {host} › blogs › {form.slug || "your-slug"}
                    </span>
                  </p>
                  <p className="mt-1.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{metaTitle || "Your meta title"}</p>
                  <p className="mt-0.5 line-clamp-2 text-[13px] leading-[1.45] text-[#4d5156] dark:text-[#bdc1c6]">
                    {form.metaDescription || "Your meta description shows here: write something that makes people want to read."}
                  </p>
                </div>
                {categoryName && (
                  <p className="mt-2 flex items-center gap-1.5 text-[12px] text-(--d-ink-3)">
                    <Icon name="folder" className="size-3.5" /> Filed under {categoryName}
                  </p>
                )}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* phones / tablets: actions pinned to the bottom */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-dashed border-(--d-line) bg-(color:--d-topbar) px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <span className="hidden text-[12.5px] font-semibold sm:block">{saveState}</span>
          <div className="flex flex-1 gap-2 sm:flex-none sm:justify-end [&>button]:px-3">{actionButtons(true)}</div>
        </div>
      </div>

      <ConfirmDialog
        open={confirm === "delete"}
        tone="danger"
        icon="trash"
        title={`Delete “${form.title || "this story"}”?`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void remove()}
      >
        {isPublished ? "It comes off the website right away and can't be brought back." : "This draft is deleted for good."} Its uploaded images (banner and story images) are removed too, unless another blog uses them.
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm === "leave"}
        tone="warning"
        icon="alert"
        title="Leave without saving?"
        confirmLabel="Discard changes"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          setSaved(form);
          setPendingCover(null);
          router.push(BLOGS_HOME);
        }}
      >
        You have changes that haven&apos;t been saved. If you leave now, they&apos;ll be lost.
      </ConfirmDialog>

      {previewOpen && (
        <PreviewOverlay
          onClose={() => setPreviewOpen(false)}
          data={{
            title: form.title,
            image: pendingCoverUrl ?? (form.image || null),
            content: form.content,
            metaDescription: form.metaDescription,
            categoryName: categories.find((c) => c.id === form.category)?.name,
            tags: form.tags.map((t) => t.name),
            author: blog?.publishedBy?.name ?? me.name,
            date: blog?.createdAt ?? null,
          }}
          unsaved={dirty}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}
