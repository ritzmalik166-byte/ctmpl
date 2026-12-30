"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { formatPhone, type ApplicationStatus } from "@/lib/enquiry/rules";
import { resendApplicationToCrm, deleteApplication, fetchApplications, updateApplication, type ApplicationsResponse, type DashboardApplication } from "../../lib/enquiriesApi";
import { call } from "../../lib/request";
import { useDashboardUser } from "../DashboardContext";
import { Avatar, Badge, Button, Card, ConfirmDialog, Icon, PageHeader, StatCard, Toast, buttonClasses, inputClass, useToast } from "../ui";
import {
  DetailSheet,
  Fact,
  FolderTabs,
  ListMessage,
  MessageNote,
  NoteEditor,
  Pager,
  ReachOut,
  SenderChecks,
  SearchLine,
  SkeletonList,
  StatusPicker,
  dateTimeFmt,
  fileSize,
  timeAgo,
  useDebounced,
  type TabDef,
} from "./InboxKit";

const PAGE_SIZE = 12;

type StatusKey = "all" | ApplicationStatus;

const STATUS_TABS: TabDef<StatusKey>[] = [
  { key: "all", label: "All", tab: "border-[#d16a42]" },
  { key: "new", label: "New", tab: "border-[#f04438]", alert: true },
  { key: "reviewing", label: "Reviewing", tab: "border-[#2b6391]" },
  { key: "shortlisted", label: "Shortlisted", tab: "border-[#a8852f]" },
  { key: "hired", label: "Hired", tab: "border-[#17b26a]" },
  { key: "rejected", label: "Not now", tab: "border-[#9d948c]" },
];

const STATUS_OPTIONS: { key: ApplicationStatus; label: string; tone: string }[] = [
  { key: "new", label: "New", tone: "border-[#fecdca] bg-[#fef3f2] text-[#b42318] dark:border-[#f04438]/30 dark:bg-[#f04438]/10 dark:text-[#f97066]" },
  { key: "reviewing", label: "Reviewing", tone: "border-[#b2ddff] bg-[#eff8ff] text-[#175cd3] dark:border-[#2e90fa]/30 dark:bg-[#2e90fa]/10 dark:text-[#84caff]" },
  { key: "shortlisted", label: "Shortlisted", tone: "border-[#fedf89] bg-[#fffaeb] text-[#b54708] dark:border-[#f79009]/30 dark:bg-[#f79009]/10 dark:text-[#fdb022]" },
  { key: "hired", label: "Hired", tone: "border-[#abefc6] bg-[#ecfdf3] text-[#067647] dark:border-[#17b26a]/30 dark:bg-[#17b26a]/10 dark:text-[#47cd89]" },
  { key: "rejected", label: "Not now", tone: "border-(--d-line-strong) bg-(color:--d-chip) text-(--d-ink)" },
];

const statusTone = { new: "amber", reviewing: "blue", shortlisted: "brass", hired: "green", rejected: "gray" } as const;
const StatusStamp = ({ status }: { status: ApplicationStatus }) => <Badge tone={statusTone[status]}>{STATUS_OPTIONS.find((o) => o.key === status)?.label}</Badge>;

/** Open the CV in a new tab, or download it. */
function CvLinks({ app, compact }: { app: DashboardApplication; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      <a href={app.resume.url} target="_blank" rel="noopener" className={buttonClasses("secondary", "sm", compact ? "px-2.5" : "")} title={`Open ${app.resume.fileName}`}>
        <Icon name="fileText" className="size-4" />
        {compact ? "CV" : "Open CV"}
      </a>
      <a href={`${app.resume.url}?download=1`} aria-label={`Download ${app.resume.fileName}`} title="Download" className="flex size-8 items-center justify-center rounded-full text-(--d-ink-2) transition hover:bg-(color:--d-hover) hover:text-(--d-ink)">
        <Icon name="download" className="size-[18px]" />
      </a>
    </span>
  );
}

/** Career applications: CVs dropped at reception from the careers page. */
export function CareerApplications() {
  const me = useDashboardUser();
  const [status, setStatus] = useState<StatusKey>("all");
  const [position, setPosition] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(query, () => setPage(1));
  const [data, setData] = useState<ApplicationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState<DashboardApplication | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<DashboardApplication | null>(null);
  const { toast, notify } = useToast();

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the request this effect starts
    setLoading(true);
    fetchApplications({ status, position, q: debounced, page, limit: PAGE_SIZE }).then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (result.ok) {
        setData(result);
        setError("");
        if (result.applications.length === 0 && page > 1) setPage((p) => p - 1);
      } else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [status, position, debounced, page, reloadKey]);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (!id) return;
    call<{ application: DashboardApplication }>(`/api/admin/applications/${encodeURIComponent(id)}`).then((r) => r.ok && setOpen(r.application));
  }, []);

  const refresh = () => setReloadKey((k) => k + 1);
  const pickStatus = (next: StatusKey) => {
    setStatus(next);
    setPage(1);
  };

  const resendCrm = async () => {
    if (!open) return;
    setBusy(true);
    const result = await resendApplicationToCrm(open.id);
    setBusy(false);
    if (result.ok) {
      setOpen(result.application);
      notify("success", "Sent to the CRM.");
      refresh();
    } else {
      const fresh = (result as { application?: DashboardApplication }).application;
      if (fresh) setOpen(fresh);
      notify("error", result.message);
    }
  };

  const save = async (patch: { status?: ApplicationStatus; adminNote?: string }) => {
    if (!open) return;
    setBusy(true);
    const result = await updateApplication(open.id, patch);
    setBusy(false);
    if (result.ok) {
      setOpen(result.application);
      notify("success", patch.status ? `Marked as ${STATUS_OPTIONS.find((o) => o.key === patch.status)?.label.toLowerCase()}.` : "Note saved.");
      refresh();
    } else notify("error", result.message);
  };

  const remove = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    const result = await deleteApplication(confirmDelete.id);
    setBusy(false);
    setConfirmDelete(null);
    if (result.ok) {
      setOpen(null);
      notify("success", "Application and CV deleted.");
      refresh();
    } else notify("error", result.message);
  };

  if (me.role !== "admin") {
    return (
      <div className="mx-auto mt-10 max-w-[520px] rounded-xl border border-(--d-line) bg-(color:--d-paper) px-6 py-10 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <p className="text-[16px] leading-snug font-semibold text-(--d-ink)">This section is for admins only.</p>
        <p className="mt-1 text-[14px] text-(--d-ink-2)">Ask an admin if you need access.</p>
      </div>
    );
  }

  const items = data?.applications ?? [];
  const counts = data?.counts;

  return (
    <div className="space-y-8">
      <PageHeader
        icon="briefcase"
        eyebrow="Hiring"
        title="Career applications"
        description="Everyone who dropped a CV on the careers page. Open the CV, move them along, keep a note for the team."
        actions={
          <Button onClick={refresh} disabled={loading}>
            <Icon name="refresh" className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard label="Total applications" value={counts?.all} total={counts?.all} icon="briefcase" tone="yellow" hint={position === "all" ? "Every position" : position} onClick={() => pickStatus("all")} />
        <StatCard label="New" value={counts?.new} total={counts?.all} icon="bell" tone="pink" onClick={() => pickStatus("new")} />
        <StatCard label="Shortlisted" value={counts?.shortlisted} total={counts?.all} icon="star" tone="blue" onClick={() => pickStatus("shortlisted")} />
        <StatCard label="Hired" value={counts?.hired} total={counts?.all} icon="userCheck" tone="green" onClick={() => pickStatus("hired")} />
      </div>

      <section>
        <div className="flex flex-col-reverse gap-3 xl:flex-row xl:items-end xl:justify-between">
          <FolderTabs label="Filter by status" tabs={STATUS_TABS} value={status} counts={counts} onChange={pickStatus} />
          <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="sm:w-[210px]">
              <span className="sr-only">Position</span>
              <select
                value={position}
                onChange={(e) => {
                  setPosition(e.target.value);
                  setPage(1);
                }}
                className={cn(inputClass, "h-10 cursor-pointer text-[14px]")}
              >
                <option value="all">Every position</option>
                {(data?.positions ?? []).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <SearchLine value={query} onChange={setQuery} placeholder="Search name, email, phone or note" className="sm:w-[300px]" />
          </div>
        </div>

        <Card className="mt-4 overflow-hidden">
          {error && !loading && (
            <ListMessage
              title="Couldn't load the applications."
              text={error}
              action={
                <Button size="sm" onClick={refresh}>
                  Try again
                </Button>
              }
            />
          )}
          {!error && loading && !data && <SkeletonList />}
          {!error && data && items.length === 0 && (
            <ListMessage
              title={debounced ? "Nobody by that name." : status === "new" ? "Every CV has been read." : "No applications yet."}
              text={debounced ? "Try another name, email or number." : "New applications from the careers page will show up here."}
            />
          )}

          {!error && items.length > 0 && (
            <div className={cn("transition-opacity", loading && "opacity-60")}>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-(--d-line) text-[11px] font-semibold tracking-[0.05em] text-(--d-ink-2) uppercase">
                      <th className="py-4 pr-3 pl-5">Applicant</th>
                      <th className="px-3 py-4">Position</th>
                      <th className="hidden px-3 py-4 xl:table-cell">Phone</th>
                      <th className="px-3 py-4">Received</th>
                      <th className="px-3 py-4">Status</th>
                      <th className="py-4 pr-5 pl-3 text-right">CV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((a) => (
                      <tr
                        key={a.id}
                        onClick={() => setOpen(a)}
                        className={cn("cursor-pointer border-b border-(--d-rule) transition-colors last:border-b-0 hover:bg-(color:--d-hover)", a.status === "new" && "bg-[#f04438]/[0.035]")}
                      >
                        <td className="py-3 pr-3 pl-5">
                          <button type="button" onClick={() => setOpen(a)} className="flex min-w-0 cursor-pointer items-center gap-3 text-left">
                            <Avatar name={a.name} />
                            <span className="min-w-0">
                              <span className={cn("block truncate text-(--d-ink)", a.status === "new" ? "font-bold" : "font-semibold")}>{a.name}</span>
                              <span className="block max-w-[260px] truncate text-[13px] text-(--d-ink-2)">{a.email}</span>
                            </span>
                          </button>
                        </td>
                        <td className="px-3 py-3 font-semibold text-(--d-ink)">{a.position}</td>
                        <td className="hidden px-3 py-3 tabular-nums text-[13px] whitespace-nowrap text-(--d-ink) xl:table-cell">{formatPhone(a.phone)}</td>
                        <td className="px-3 py-3 text-[13px] whitespace-nowrap text-(--d-ink-2)" title={a.createdAt ? dateTimeFmt.format(new Date(a.createdAt)) : undefined}>
                          {timeAgo(a.createdAt)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusStamp status={a.status} />
                        </td>
                        <td className="py-3 pr-5 pl-3 text-right">
                          <CvLinks app={a} compact />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="lg:hidden">
                {items.map((a) => (
                  <li key={a.id} className={cn("border-b border-(--d-rule) py-4 pr-4 pl-4 last:border-b-0 sm:pl-5", a.status === "new" && "bg-[#f04438]/[0.035]")}>
                    <button type="button" onClick={() => setOpen(a)} className="flex w-full cursor-pointer items-start gap-3 text-left">
                      <Avatar name={a.name} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={cn("truncate text-sm text-(--d-ink)", a.status === "new" ? "font-bold" : "font-semibold")}>{a.name}</span>
                          <StatusStamp status={a.status} />
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] font-semibold text-(--d-ink-2)">{a.position}</span>
                        <span className="mt-0.5 block text-xs text-(--d-ink-3)">
                          {timeAgo(a.createdAt)} · {formatPhone(a.phone)}
                        </span>
                      </span>
                    </button>
                    <div className="mt-2.5 flex justify-end">
                      <CvLinks app={a} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data && <Pager pagination={data.pagination} loading={loading} onPage={setPage} />}
        </Card>
      </section>

      <DetailSheet
        open={!!open}
        onClose={() => setOpen(null)}
        eyebrow={open ? `Application · ${open.createdAt ? dateTimeFmt.format(new Date(open.createdAt)) : ""}` : ""}
        title={open?.name ?? ""}
        footer={
          open && (
            <>
              <span className="text-[12.5px] text-(--d-ink-3)">{open.handledBy ? `Last updated by ${open.handledBy}` : "Not handled yet"}</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(open)} className="text-[#d92d20] hover:text-[#d92d20] dark:text-[#f97066]">
                <Icon name="trash" className="size-4" /> Delete
              </Button>
            </>
          )
        }
      >
        {open && (
          <div key={open.id} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Fact label="Position" icon="briefcase">
                <span className="font-semibold">{open.position}</span>
              </Fact>
              <Fact label="Phone" icon="phone">
                <a href={`tel:${open.phone}`} className="tabular-nums hover:text-(--d-accent)">
                  {formatPhone(open.phone)}
                </a>
              </Fact>
              <Fact label="Email" icon="mail">
                <a href={`mailto:${open.email}`} className="text-(--d-accent) hover:underline">
                  {open.email}
                </a>
              </Fact>
            </div>

            <ReachOut email={open.email} phone={open.phone} subject={`Your application for ${open.position} at CTM`} />

            <SenderChecks country={open.country} verifiedBy={open.verifiedBy} crm={open.crm} busy={busy} onResend={resendCrm} />

            {/* the CV */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--d-line) bg-(color:--d-paper-2) px-4 py-3">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded-md bg-[#d92d20] text-[10px] font-bold tracking-wide text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)]">PDF</span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-(--d-ink)">{open.resume.fileName}</span>
                  <span className="block text-[12.5px] text-(--d-ink-3)">{fileSize(open.resume.size)}</span>
                </span>
              </span>
              <CvLinks app={open} />
            </div>

            {open.note && (
              <div>
                <p className="mb-2 text-[11.5px] font-semibold tracking-[0.05em] text-(--d-ink-3) uppercase">Their note</p>
                <MessageNote>{open.note}</MessageNote>
              </div>
            )}

            <div>
              <p className="mb-2 text-[11.5px] font-semibold tracking-[0.05em] text-(--d-ink-3) uppercase">Status</p>
              <StatusPicker value={open.status} options={STATUS_OPTIONS} busy={busy} onChange={(s) => save({ status: s })} />
            </div>

            <NoteEditor initial={open.adminNote} busy={busy} onSave={(adminNote) => save({ adminNote })} />
          </div>
        )}
      </DetailSheet>

      <ConfirmDialog
        open={!!confirmDelete}
        icon="trash"
        title={`Delete ${confirmDelete?.name ?? ""}'s application?`}
        confirmLabel="Yes, delete"
        busy={busy}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={remove}
      >
        The application and their CV are removed for good.
      </ConfirmDialog>

      <Toast toast={toast} />
    </div>
  );
}
