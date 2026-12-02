"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import {
  deleteBlog,
  fetchBlogs,
  fetchCategories,
  formatDate,
  timeAgo,
  updateBlog,
  type BlogCounts,
  type BlogView,
  type Category,
  type DashboardBlog,
  type Pagination,
} from "../../lib/blogsApi";
import { useDashboardUser } from "../DashboardContext";
import { Badge, Button, Card, ConfirmDialog, Icon, PageHeader, StatCard, Switch, Tape, Toast, buttonClasses, inputClass, useToast } from "../ui";
import { BlogThumb } from "./BlogThumb";

export const BLOGS_HOME = "/admin-dashboard/blogs";
export const editHref = (blog: { id: string }) => `${BLOGS_HOME}/${blog.id}/edit`;
export const previewHref = (blog: { id: string }) => `${BLOGS_HOME}/${blog.id}/preview`;

const VIEW_KEY = "ctm-dash-blog-layout";

const TABS: { view: BlogView; label: string; tab: string; count: keyof BlogCounts }[] = [
  { view: "all", label: "All", tab: "border-[#d16a42]", count: "all" },
  { view: "live", label: "Live", tab: "border-[#3e805f]", count: "live" },
  { view: "drafts", label: "Drafts", tab: "border-[#2b6391]", count: "drafts" },
  { view: "hidden", label: "Hidden", tab: "border-[#e05a47]", count: "hidden" },
  { view: "trending", label: "Trending", tab: "border-[#b98b29]", count: "trending" },
];

type Data = { blogs: DashboardBlog[]; pagination: Pagination; counts: BlogCounts };
type Busy = { id: string; what: "active" | "trending" | "publish" | "delete" } | null;

/** Stamps that say where a blog stands: published or draft, on the site or hidden. */
export function BlogStamps({ blog, compact }: { blog: Pick<DashboardBlog, "blogStatus" | "isActive" | "isTrending">; compact?: boolean }) {
  const live = blog.blogStatus === "published" && blog.isActive;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {live ? (
        <Badge tone="green">Live</Badge>
      ) : blog.blogStatus === "published" ? (
        <Badge tone="amber">Hidden</Badge>
      ) : (
        <Badge tone="blue">Draft</Badge>
      )}
      {!compact && blog.blogStatus === "draft" && blog.isActive && (
        <span className="font-typewriter text-[10px] font-bold tracking-[1px] text-(--d-ink-3) uppercase">goes live when published</span>
      )}
      {blog.isTrending && (
        <Badge tone="brass" className="rotate-[2deg]">
          ★ Trending
        </Badge>
      )}
    </span>
  );
}

function IconButton({ label, onClick, disabled, active, tone = "accent", children }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; tone?: "accent" | "danger" | "brass"; children: React.ReactNode }) {
  const tones = {
    accent: "hover:bg-(color:--d-hover) hover:text-(--d-accent)",
    danger: "hover:bg-[#e05a47]/10 hover:text-[#e05a47]",
    brass: "hover:bg-[#b98b29]/12 hover:text-[#a8852f]",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--d-ink-3) transition disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
        tones[tone],
        active && tone === "brass" && "text-[#b98b29] dark:text-[#c8a252]"
      )}
    >
      {children}
    </button>
  );
}

function BlogActions({
  blog,
  busy,
  canDelete,
  showPublish = true,
  onToggleActive,
  onToggleTrending,
  onPublish,
  onDelete,
}: {
  blog: DashboardBlog;
  busy: Busy;
  canDelete: boolean;
  showPublish?: boolean;
  onToggleActive: () => void;
  onToggleTrending: () => void;
  onPublish: () => void;
  onDelete: () => void;
}) {
  const mine = busy?.id === blog.id;
  return (
    <div className="flex items-center justify-end gap-1">
      {showPublish && blog.blogStatus === "draft" && (
        <Button size="sm" variant="success" disabled={mine} onClick={onPublish} className="mr-1 h-7 px-3 text-[12px]">
          {mine && busy?.what === "publish" ? "Publishing…" : "Publish"}
        </Button>
      )}
      <span title={blog.isActive ? "Shown on the website" : "Hidden from the website"} className="mx-1 flex items-center">
        <Switch checked={blog.isActive} onChange={onToggleActive} disabled={mine} label={blog.isActive ? `Hide “${blog.title}” from the website` : `Show “${blog.title}” on the website`} />
      </span>
      <IconButton label={blog.isTrending ? "Remove from trending" : "Mark as trending"} onClick={onToggleTrending} disabled={mine} active={blog.isTrending} tone="brass">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]" fill={blog.isTrending ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9L12 3.5Z" />
        </svg>
      </IconButton>
      <Link href={previewHref(blog)} aria-label={`Preview “${blog.title}”`} title="Preview" className="flex size-8 shrink-0 items-center justify-center rounded-full text-(--d-ink-3) transition hover:bg-(color:--d-hover) hover:text-(--d-accent)">
        <Icon name="eye" className="size-[18px]" />
      </Link>
      <Link href={editHref(blog)} aria-label={`Edit “${blog.title}”`} title="Edit" className="flex size-8 shrink-0 items-center justify-center rounded-full text-(--d-ink-3) transition hover:bg-(color:--d-hover) hover:text-(--d-accent)">
        <Icon name="pen" className="size-[18px]" />
      </Link>
      <IconButton
        label={canDelete ? `Delete “${blog.title}”` : "Only admins can delete a published blog"}
        onClick={onDelete}
        disabled={mine || !canDelete}
        tone="danger"
      >
        <Icon name="trash" className="size-[18px]" />
      </IconButton>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-(--d-rule) py-4 pr-5 pl-11 last:border-b-0">
          <span className="h-14 w-20 animate-pulse rounded bg-(color:--d-chip)" />
          <div className="flex-1 space-y-2">
            <span className="block h-3.5 w-2/3 max-w-[340px] animate-pulse rounded bg-(color:--d-chip)" />
            <span className="block h-3 w-1/3 max-w-[180px] animate-pulse rounded bg-(color:--d-chip)" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Blog management: every story on file, filter / search, quick switches and delete. */
export function BlogManagement() {
  const me = useDashboardUser();
  const isAdmin = me.role === "admin";
  const [view, setView] = useState<BlogView>("all");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [data, setData] = useState<Data | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [confirmDelete, setConfirmDelete] = useState<DashboardBlog | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { toast, notify } = useToast();

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved layout after hydration
      if (localStorage.getItem(VIEW_KEY) === "grid") setLayout("grid");
    } catch {
      /* storage blocked: keep the default */
    }
    void fetchCategories().then((r) => r.ok && setCategories(r.categories));
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebounced(query);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the request this effect starts
    setLoading(true);
    fetchBlogs({ view, q: debounced, page, category }).then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (result.ok) {
        setData(result);
        setError("");
        if (result.blogs.length === 0 && page > 1) setPage((p) => p - 1);
      } else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [view, debounced, page, category, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);
  const pickView = (next: BlogView) => {
    setView(next);
    setPage(1);
  };
  const pickLayout = (next: "list" | "grid") => {
    setLayout(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* not remembered */
    }
  };

  /** Optimistic quick edit: flip the row at once, roll back if the server says no. */
  const quickUpdate = async (blog: DashboardBlog, what: "active" | "trending" | "publish") => {
    const changes =
      what === "active" ? { isActive: !blog.isActive } : what === "trending" ? { isTrending: !blog.isTrending } : { blogStatus: "published" as const, isActive: true };
    const patch = (b: DashboardBlog): DashboardBlog => (b.id === blog.id ? { ...b, ...changes } : b);
    setBusy({ id: blog.id, what });
    setData((d) => (d ? { ...d, blogs: d.blogs.map(patch) } : d));
    const result = await updateBlog(blog.id, changes);
    setBusy(null);
    if (result.ok) {
      const label =
        what === "publish" ? "is now live" : what === "active" ? (changes.isActive ? "is visible on the website" : "is hidden from the website") : changes.isTrending ? "is trending" : "is no longer trending";
      notify("success", `“${blog.title}” ${label}.`);
      refresh(); // counts + filters may have changed
    } else {
      setData((d) => (d ? { ...d, blogs: d.blogs.map((b) => (b.id === blog.id ? blog : b)) } : d));
      notify("error", result.message);
    }
  };

  const remove = async (blog: DashboardBlog) => {
    setBusy({ id: blog.id, what: "delete" });
    const result = await deleteBlog(blog.id);
    setBusy(null);
    setConfirmDelete(null);
    if (result.ok) {
      notify("success", result.message);
      refresh();
    } else notify("error", result.message);
  };

  const canDelete = (blog: DashboardBlog) => isAdmin || blog.blogStatus === "draft";
  const blogs = data?.blogs ?? [];
  const counts = data?.counts;
  const pagination = data?.pagination;
  const filtered = Boolean(debounced || category);

  const actions = (blog: DashboardBlog, showPublish = true) => (
    <BlogActions
      blog={blog}
      showPublish={showPublish}
      busy={busy}
      canDelete={canDelete(blog)}
      onToggleActive={() => void quickUpdate(blog, "active")}
      onToggleTrending={() => void quickUpdate(blog, "trending")}
      onPublish={() => void quickUpdate(blog, "publish")}
      onDelete={() => setConfirmDelete(blog)}
    />
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Editorial desk"
        title="Blogs"
        description="Write, publish and look after every story on the website, all from one desk."
        actions={
          <>
            <Button onClick={refresh} disabled={loading} aria-label="Refresh" className="max-sm:px-3">
              <Icon name="refresh" className={cn("size-4", loading && "animate-spin")} />
              <span className="max-sm:hidden">Refresh</span>
            </Button>
            <Link href={`${BLOGS_HOME}/new`} className={buttonClasses("primary")}>
              <Icon name="plus" className="size-4" />
              New blog
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard label="Stories on file" value={counts?.all} total={counts?.all} icon="fileText" tone="yellow" hint="Drafts + published" onClick={() => pickView("all")} />
        <StatCard label="Live on the site" value={counts?.live} total={counts?.all} icon="globe" tone="green" hint={counts ? `${counts.all ? Math.round((counts.live / counts.all) * 100) : 0}% of all stories` : undefined} onClick={() => pickView("live")} />
        <StatCard label="Drafts in progress" value={counts?.drafts} total={counts?.all} icon="pen" tone="blue" hint={counts ? `${counts.drafts} waiting to publish` : undefined} onClick={() => pickView("drafts")} />
        <StatCard label="Hidden from site" value={counts?.hidden} total={counts?.all} icon="eyeOff" tone="pink" hint="Switched off" onClick={() => pickView("hidden")} />
      </div>

      <section>
        <div className="mb-5">
          <div className="flex flex-wrap items-end gap-3">
            <label className="relative flex min-w-0 basis-full items-end sm:max-w-[340px] sm:flex-1 sm:basis-auto">
              <span className="sr-only">Search by title</span>
              <Icon name="search" className="absolute bottom-[10px] left-0.5 size-4 text-(--d-ink-3)" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title"
                className="h-[40px] w-full border-b-[1.5px] border-[#8fb3d9] bg-transparent pl-7 font-caveat text-[21px] font-bold text-(--d-ink) outline-none placeholder:font-normal placeholder:text-(--d-ink-3) focus:border-(--d-accent)"
              />
            </label>
            {categories.length > 0 && (
              <label className="min-w-0 flex-1 sm:w-[200px] sm:flex-none">
                <span className="sr-only">Category</span>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className={cn(inputClass, "h-10 cursor-pointer text-[14px]")}
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div role="group" aria-label="Layout" className="ml-auto flex h-10 shrink-0 items-center rounded-full bg-(color:--d-chip) p-1">
              {(["list", "grid"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={layout === mode}
                  aria-label={mode === "list" ? "List view" : "Card view"}
                  title={mode === "list" ? "List view" : "Card view"}
                  onClick={() => pickLayout(mode)}
                  className={cn(
                    "flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition",
                    layout === mode ? "bg-(color:--d-paper) text-(--d-accent) shadow-[0_1px_3px_var(--d-shadow)]" : "text-(--d-ink-3) hover:text-(--d-ink)"
                  )}
                >
                  <Icon name={mode === "list" ? "rows" : "grid"} className="size-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div role="tablist" aria-label="Filter blogs" className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((tab) => {
            const selected = view === tab.view;
            const count = counts?.[tab.count];
            return (
              <button
                key={tab.view}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => pickView(tab.view)}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center gap-2 rounded-t-lg border-t-[3px] px-4 pt-2.5 pb-2 font-typewriter text-[11px] font-bold tracking-[1.4px] uppercase transition-colors",
                  selected ? cn("bg-(color:--d-paper) text-(--d-ink) shadow-[0_-4px_10px_-6px_var(--d-shadow)]", tab.tab) : "border-transparent bg-(color:--d-chip) text-(--d-ink-3) hover:text-(--d-ink)"
                )}
              >
                {tab.label}
                {count !== undefined && <span className="rounded-full bg-(color:--d-paper-2) px-1.5 py-0.5 text-[10px] tracking-normal text-(--d-ink-2)">{count}</span>}
              </button>
            );
          })}
        </div>

        {error && !loading ? (
          <Card ledger className="rounded-tl-none px-6 py-12 text-center">
            <p role="alert" className="font-caveat text-[22px] font-bold text-[#c7412f]">
              {error}
            </p>
            <Button size="sm" className="mt-3" onClick={refresh}>
              Try again
            </Button>
          </Card>
        ) : !data && loading ? (
          <Card ledger className="rounded-tl-none">
            <ListSkeleton />
          </Card>
        ) : blogs.length === 0 ? (
          <Card ledger className="rounded-tl-none px-6 py-16 pl-11 text-center">
            <div className="relative mx-auto w-fit rotate-[-1.5deg] bg-[#fbe9a6] px-7 pt-7 pb-5 text-[#4a3b17] shadow-[0_10px_16px_-8px_rgba(64,41,20,0.45)]">
              <Tape className="w-14" />
              <p className="font-caveat text-[26px] leading-tight font-bold">
                {filtered ? "No stories match that." : view === "all" ? "The desk is clear." : `Nothing in “${TABS.find((t) => t.view === view)?.label}”.`}
              </p>
              <p className="mt-1 font-caveat text-[19px]">{filtered ? "Try another title or category." : "Your first story is one click away."}</p>
            </div>
            {!filtered && (
              <Link href={`${BLOGS_HOME}/new`} className={buttonClasses("primary", "md", "mt-6")}>
                <Icon name="plus" className="size-4" />
                Write a blog
              </Link>
            )}
          </Card>
        ) : layout === "list" ? (
          <Card ledger className={cn("rounded-tl-none transition-opacity", loading && "opacity-60")}>
            {/* tablet / desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-(--d-line) font-typewriter text-[10px] font-bold tracking-[1.6px] text-(--d-ink-2) uppercase">
                    <th className="py-4 pr-3 pl-11">Story</th>
                    <th className="hidden px-3 py-4 xl:table-cell">Category</th>
                    <th className="px-3 py-4">Status</th>
                    <th className="hidden px-3 py-4 text-right 2xl:table-cell">Views</th>
                    <th className="hidden px-3 py-4 xl:table-cell">Updated</th>
                    <th className="py-4 pr-5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog.id} className="group border-b border-(--d-rule) transition-colors last:border-b-0 hover:bg-(color:--d-hover)">
                      <td className="py-3 pr-3 pl-11">
                        <Link href={editHref(blog)} className="flex min-w-0 items-center gap-3.5">
                          <BlogThumb src={blog.image} className="h-14 w-20 shrink-0 rounded-[3px] shadow-[0_2px_5px_var(--d-shadow)] ring-2 ring-white dark:ring-[#3a353a]" />
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold text-(--d-ink) transition-colors group-hover:text-(--d-accent)">{blog.title}</span>
                            <span className="mt-0.5 line-clamp-1 font-typewriter text-[11.5px] break-all text-(--d-ink-3)">/{blog.slug}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="hidden px-3 py-3 xl:table-cell">
                        {blog.category ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-(color:--d-chip) px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-(--d-ink-2)">
                            <Icon name="folder" className="size-3.5" />
                            {blog.category.name}
                          </span>
                        ) : (
                          <span className="text-(--d-ink-3)">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <BlogStamps blog={blog} compact />
                        {blog.blogStatus === "draft" && (
                          <button
                            type="button"
                            onClick={() => void quickUpdate(blog, "publish")}
                            disabled={busy?.id === blog.id}
                            className="mt-1.5 flex cursor-pointer items-center gap-1 text-[12px] font-bold whitespace-nowrap text-[#3e805f] hover:underline disabled:opacity-50 dark:text-[#6fc28d]"
                          >
                            <Icon name="plane" className="size-3.5" />
                            {busy?.id === blog.id && busy.what === "publish" ? "Publishing…" : "Publish now"}
                          </button>
                        )}
                      </td>
                      <td className="hidden px-3 py-3 text-right font-typewriter text-[13px] text-(--d-ink-2) tabular-nums 2xl:table-cell">{blog.totalViews.toLocaleString("en-IN")}</td>
                      <td className="hidden px-3 py-3 whitespace-nowrap xl:table-cell">
                        <span className="block text-(--d-ink-2)" title={formatDate(blog.updatedAt)}>
                          {timeAgo(blog.updatedAt)}
                        </span>
                        {blog.publishedBy && <span className="block text-[12px] text-(--d-ink-3)">by {blog.publishedBy.name}</span>}
                      </td>
                      <td className="py-3 pr-4 pl-3">{actions(blog, false)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* phones */}
            <ul className="md:hidden">
              {blogs.map((blog) => (
                <li key={blog.id} className="border-b border-(--d-rule) py-4 pr-4 pl-10 last:border-b-0">
                  <Link href={editHref(blog)} className="flex gap-3">
                    <BlogThumb src={blog.image} className="h-16 w-[88px] shrink-0 rounded-[3px] shadow-[0_2px_5px_var(--d-shadow)]" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[15px] leading-snug font-semibold text-(--d-ink)">{blog.title}</span>
                      <span className="mt-1 block text-[12px] text-(--d-ink-3)">
                        {blog.category?.name ? `${blog.category.name} · ` : ""}
                        {timeAgo(blog.updatedAt)}
                      </span>
                    </span>
                  </Link>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <BlogStamps blog={blog} compact />
                    {actions(blog)}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <div className={cn("grid gap-5 pt-3 sm:grid-cols-2 xl:grid-cols-3", loading && "opacity-60")}>
            {blogs.map((blog, i) => (
              <Card key={blog.id} className="group flex flex-col p-2.5 pb-0 transition-[translate,rotate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_30px_-14px_var(--d-shadow)]" style={{ rotate: `${[-0.6, 0.5, -0.3][i % 3]}deg` }}>
                <Tape className="w-14" />
                <Link href={editHref(blog)} className="relative block">
                  <BlogThumb src={blog.image} alt="" className="aspect-[16/10] w-full rounded-[2px]" />
                  <span className="absolute top-2.5 left-2.5 rounded-[4px] bg-(color:--d-paper)/92 px-1.5 py-1 shadow-sm backdrop-blur">
                    <BlogStamps blog={blog} compact />
                  </span>
                </Link>
                <div className="flex flex-1 flex-col px-2 pt-3.5 pb-1">
                  {blog.category && <p className="font-typewriter text-[10.5px] font-bold tracking-[1.4px] text-(--d-accent) uppercase">{blog.category.name}</p>}
                  <Link href={editHref(blog)} className="mt-1 line-clamp-2 font-instrument text-[20px] leading-tight font-bold text-(--d-ink) transition-colors group-hover:text-(--d-accent)">
                    {blog.title}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 font-serif-roman text-[16px] leading-snug text-(--d-ink-2)">{blog.metaDescription}</p>
                  <p className="mt-auto flex items-center gap-3 pt-3 text-[12px] text-(--d-ink-3)">
                    <span className="flex items-center gap-1">
                      <Icon name="eye" className="size-3.5" />
                      {blog.totalViews.toLocaleString("en-IN")}
                    </span>
                    <span>Updated {timeAgo(blog.updatedAt)}</span>
                  </p>
                </div>
                <div className="mt-3 border-t-2 border-dashed border-(--d-line) px-1 py-2">{actions(blog)}</div>
              </Card>
            ))}
          </div>
        )}

        {pagination && pagination.total > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-typewriter text-[11px] tracking-[1.2px] text-(--d-ink-2) uppercase">
              {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} stories
            </p>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" disabled={pagination.page <= 1 || loading} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                <Icon name="chevronLeft" className="size-4" />
                <span className="hidden sm:inline">Prev</span>
              </Button>
              <span className="font-caveat text-[20px] font-bold text-(--d-ink)">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button size="sm" variant="ghost" disabled={!pagination.hasNextPage || loading} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                <span className="hidden sm:inline">Next</span>
                <Icon name="chevronRight" className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={!!confirmDelete}
        tone="danger"
        icon="trash"
        title={`Delete “${confirmDelete?.title ?? ""}”?`}
        confirmLabel="Yes, delete"
        busy={busy?.what === "delete"}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && void remove(confirmDelete)}
      >
        {confirmDelete?.blogStatus === "published"
          ? "This story is published. It comes off the website right away and can't be brought back. Its uploaded images are deleted too, unless another blog uses them."
          : "This draft and its uploaded images are deleted for good."}
      </ConfirmDialog>

      <Toast toast={toast} />
    </div>
  );
}
