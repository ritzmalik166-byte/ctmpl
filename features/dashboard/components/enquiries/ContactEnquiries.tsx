"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { CONTACT_FORM_LABELS, formatPhone, type ContactForm, type EnquiryStatus } from "@/lib/enquiry/rules";
import { resendEnquiryToCrm, deleteEnquiry, fetchEnquiries, updateEnquiry, type DashboardEnquiry, type EnquiriesResponse } from "../../lib/enquiriesApi";
import { call } from "../../lib/request";
import { useDashboardUser } from "../DashboardContext";
import { Avatar, Badge, Button, Card, ConfirmDialog, Icon, PageHeader, StatCard, Toast, useToast } from "../ui";
import {
  ChipRow,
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
  timeAgo,
  useDebounced,
  type TabDef,
} from "./InboxKit";

const PAGE_SIZE = 12;

type StatusKey = "all" | EnquiryStatus;
type FormKey = "all" | ContactForm;

const STATUS_TABS: TabDef<StatusKey>[] = [
  { key: "all", label: "All", tab: "border-[#d16a42]" },
  { key: "new", label: "New", tab: "border-[#f04438]", alert: true },
  { key: "contacted", label: "Contacted", tab: "border-[#2b6391]" },
  { key: "closed", label: "Closed", tab: "border-[#17b26a]" },
];

const STATUS_OPTIONS: { key: EnquiryStatus; label: string; tone: string }[] = [
  { key: "new", label: "New", tone: "border-[#fecdca] bg-[#fef3f2] text-[#b42318] dark:border-[#f04438]/30 dark:bg-[#f04438]/10 dark:text-[#f97066]" },
  { key: "contacted", label: "Contacted", tone: "border-[#b2ddff] bg-[#eff8ff] text-[#175cd3] dark:border-[#2e90fa]/30 dark:bg-[#2e90fa]/10 dark:text-[#84caff]" },
  { key: "closed", label: "Closed", tone: "border-[#abefc6] bg-[#ecfdf3] text-[#067647] dark:border-[#17b26a]/30 dark:bg-[#17b26a]/10 dark:text-[#47cd89]" },
];

const statusTone = { new: "amber", contacted: "blue", closed: "green" } as const;
const formTone: Record<ContactForm, string> = {
  "meeting-room": "bg-[#fef3f2] text-[#b42318] ring-[#b42318]/15 dark:bg-[#f04438]/12 dark:text-[#f97066]",
  "blog-enquiry": "bg-[#eff8ff] text-[#175cd3] ring-[#175cd3]/15 dark:bg-[#2e90fa]/12 dark:text-[#84caff]",
  "menu-letter": "bg-[#fffaeb] text-[#b54708] ring-[#b54708]/15 dark:bg-[#f79009]/12 dark:text-[#fdb022]",
  newsletter: "bg-[#ecfdf3] text-[#067647] ring-[#067647]/15 dark:bg-[#17b26a]/12 dark:text-[#47cd89]",
};

const StatusStamp = ({ status }: { status: EnquiryStatus }) => <Badge tone={statusTone[status]}>{STATUS_OPTIONS.find((o) => o.key === status)?.label}</Badge>;
const FormTag = ({ form }: { form: ContactForm }) => (
  <span className={cn("inline-flex h-[22px] items-center rounded-md px-2 text-[12px] font-medium whitespace-nowrap ring-1 ring-inset", formTone[form])}>{CONTACT_FORM_LABELS[form]}</span>
);

/** The sender's name, or their email for a newsletter sign-up. */
const who = (e: DashboardEnquiry) => e.name || e.email || "Someone";
const preview = (e: DashboardEnquiry) => (e.form === "newsletter" ? "Signed up for the newsletter." : e.message || (e.serviceLabel ? `Needs help with ${e.serviceLabel}.` : "—"));

/** Contact enquiries: every message from the website's contact forms and newsletter sign-ups. */
export function ContactEnquiries() {
  const me = useDashboardUser();
  const [status, setStatus] = useState<StatusKey>("all");
  const [form, setForm] = useState<FormKey>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(query, () => setPage(1));
  const [data, setData] = useState<EnquiriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState<DashboardEnquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<DashboardEnquiry | null>(null);
  const { toast, notify } = useToast();

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the request this effect starts
    setLoading(true);
    fetchEnquiries({ form, status, q: debounced, page, limit: PAGE_SIZE }).then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (result.ok) {
        setData(result);
        setError("");
        if (result.enquiries.length === 0 && page > 1) setPage((p) => p - 1);
      } else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [form, status, debounced, page, reloadKey]);

  // opened from a notification email: /admin-dashboard/enquiries?open=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (!id) return;
    call<{ enquiry: DashboardEnquiry }>(`/api/admin/enquiries/${encodeURIComponent(id)}`).then((r) => r.ok && setOpen(r.enquiry));
  }, []);

  const refresh = () => setReloadKey((k) => k + 1);
  const pickStatus = (next: StatusKey) => {
    setStatus(next);
    setPage(1);
  };
  const pickForm = (next: FormKey) => {
    setForm(next);
    setPage(1);
  };

  const resendCrm = async () => {
    if (!open) return;
    setBusy(true);
    const result = await resendEnquiryToCrm(open.id);
    setBusy(false);
    if (result.ok) {
      setOpen(result.enquiry);
      notify("success", "Sent to the CRM.");
      refresh();
    } else {
      const fresh = (result as { enquiry?: DashboardEnquiry }).enquiry;
      if (fresh) setOpen(fresh);
      notify("error", result.message);
    }
  };

  const save = async (patch: { status?: EnquiryStatus; adminNote?: string }) => {
    if (!open) return;
    setBusy(true);
    const result = await updateEnquiry(open.id, patch);
    setBusy(false);
    if (result.ok) {
      setOpen(result.enquiry);
      notify("success", patch.status ? `Marked as ${patch.status}.` : "Note saved.");
      refresh();
    } else notify("error", result.message);
  };

  const remove = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    const result = await deleteEnquiry(confirmDelete.id);
    setBusy(false);
    setConfirmDelete(null);
    if (result.ok) {
      setOpen(null);
      notify("success", "Enquiry deleted.");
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

  const items = data?.enquiries ?? [];
  const counts = data?.counts;
  const formCounts = data?.formCounts;
  const formOptions: { key: FormKey; label: string; count?: number }[] = [
    { key: "all", label: "Every form", count: formCounts?.all },
    ...(Object.keys(CONTACT_FORM_LABELS) as ContactForm[]).map((f) => ({ key: f, label: CONTACT_FORM_LABELS[f], count: formCounts?.[f] })),
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        icon="inbox"
        eyebrow="Leads"
        title="Contact enquiries"
        description="Every note left on the website: meeting requests, blog enquiries, letters from the menu and newsletter sign-ups."
        actions={
          <Button onClick={refresh} disabled={loading}>
            <Icon name="refresh" className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard label="Total enquiries" value={counts?.all} total={counts?.all} icon="inbox" tone="yellow" hint={form === "all" ? "Every form" : CONTACT_FORM_LABELS[form]} onClick={() => pickStatus("all")} />
        <StatCard label="Awaiting reply" value={counts?.new} total={counts?.all} icon="bell" tone="pink" onClick={() => pickStatus("new")} />
        <StatCard label="Contacted" value={counts?.contacted} total={counts?.all} icon="phone" tone="blue" onClick={() => pickStatus("contacted")} />
        <StatCard label="Closed" value={counts?.closed} total={counts?.all} icon="check" tone="green" onClick={() => pickStatus("closed")} />
      </div>

      <section className="space-y-4">
        <ChipRow label="Filter by form" options={formOptions} value={form} onChange={pickForm} />

        <div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-end sm:justify-between">
            <FolderTabs label="Filter by status" tabs={STATUS_TABS} value={status} counts={counts} onChange={pickStatus} />
            <SearchLine value={query} onChange={setQuery} placeholder="Search name, email, phone or message" className="mb-2 sm:w-[320px]" />
          </div>

          <Card className="mt-4 overflow-hidden">
            {error && !loading && (
              <ListMessage
                title="Couldn't load the enquiries."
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
                title={debounced ? "Nothing matches that." : status === "new" ? "No one's waiting." : "The desk is clear."}
                text={debounced ? "Try another name, email, number or word." : status === "new" ? "Every note has had a reply. Nice work." : "New enquiries from the website will show up here."}
              />
            )}

            {!error && items.length > 0 && (
              <div className={cn("transition-opacity", loading && "opacity-60")}>
                {/* desk: a table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full table-fixed text-left text-sm">
                    <colgroup>
                      <col className="w-[30%]" />
                      <col className="w-[13%]" />
                      <col />
                      <col className="w-[11%]" />
                      <col className="w-[12%]" />
                    </colgroup>
                    <thead>
                      <tr className="border-b border-(--d-line) text-[11px] font-semibold tracking-[0.05em] text-(--d-ink-2) uppercase">
                        <th className="py-4 pr-3 pl-5">From</th>
                        <th className="px-3 py-4">Form</th>
                        <th className="px-3 py-4">Message</th>
                        <th className="px-3 py-4">Received</th>
                        <th className="py-4 pr-5 pl-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((e) => (
                        <tr
                          key={e.id}
                          onClick={() => setOpen(e)}
                          className={cn("cursor-pointer border-b border-(--d-rule) transition-colors last:border-b-0 hover:bg-(color:--d-hover)", e.status === "new" && "bg-[#f04438]/[0.035]")}
                        >
                          <td className="py-3 pr-3 pl-5">
                            <button type="button" onClick={() => setOpen(e)} className="flex w-full min-w-0 cursor-pointer items-center gap-3 text-left">
                              <Avatar name={who(e)} />
                              <span className="min-w-0">
                                <span className={cn("block truncate text-(--d-ink)", e.status === "new" ? "font-bold" : "font-semibold")}>{who(e)}</span>
                                <span className="block truncate text-[13px] text-(--d-ink-2)">{[e.phone && formatPhone(e.phone), e.name && e.email].filter(Boolean).join(" · ") || "—"}</span>
                              </span>
                            </button>
                          </td>
                          <td className="px-3 py-3">
                            <FormTag form={e.form} />
                          </td>
                          <td className="px-3 py-3">
                            <p className="line-clamp-2 text-[13.5px] leading-snug text-(--d-ink-2)">{preview(e)}</p>
                          </td>
                          <td className="px-3 py-3 text-[13px] whitespace-nowrap text-(--d-ink-2)" title={e.createdAt ? dateTimeFmt.format(new Date(e.createdAt)) : undefined}>
                            {timeAgo(e.createdAt)}
                          </td>
                          <td className="py-3 pr-5 pl-3">
                            <StatusStamp status={e.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* phones and tablets: index cards */}
                <ul className="lg:hidden">
                  {items.map((e) => (
                    <li key={e.id} className={cn("border-b border-(--d-rule) last:border-b-0", e.status === "new" && "bg-[#f04438]/[0.035]")}>
                      <button type="button" onClick={() => setOpen(e)} className="flex w-full cursor-pointer items-start gap-3 py-4 pr-4 pl-4 text-left transition-colors hover:bg-(color:--d-hover) sm:pl-5">
                        <Avatar name={who(e)} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className={cn("truncate text-sm text-(--d-ink)", e.status === "new" ? "font-bold" : "font-semibold")}>{who(e)}</span>
                            <StatusStamp status={e.status} />
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <FormTag form={e.form} />
                            <span className="text-xs text-(--d-ink-3)">{timeAgo(e.createdAt)}</span>
                          </span>
                          <span className="mt-1.5 line-clamp-2 block text-[13px] leading-snug text-(--d-ink-2)">{preview(e)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data && <Pager pagination={data.pagination} loading={loading} onPage={setPage} />}
          </Card>
        </div>
      </section>

      <DetailSheet
        open={!!open}
        onClose={() => setOpen(null)}
        eyebrow={open ? `${CONTACT_FORM_LABELS[open.form]} · ${open.createdAt ? dateTimeFmt.format(new Date(open.createdAt)) : ""}` : ""}
        title={open ? who(open) : ""}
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
              {open.email && (
                <Fact label="Email" icon="mail">
                  <a href={`mailto:${open.email}`} className="text-(--d-accent) underline-offset-2 hover:underline">
                    {open.email}
                  </a>
                </Fact>
              )}
              {open.phone && (
                <Fact label="Phone" icon="phone">
                  <a href={`tel:${open.phone}`} className="tabular-nums text-(--d-ink) hover:text-(--d-accent)">
                    {formatPhone(open.phone)}
                  </a>
                </Fact>
              )}
              {open.serviceLabel && <Fact label="Needs help with">{open.serviceLabel}</Fact>}
              {open.page && (
                <Fact label="Sent from" icon="link">
                  <a href={open.page} target="_blank" rel="noopener noreferrer" className="break-all text-(--d-accent) hover:underline">
                    {open.sourceTitle || open.page}
                  </a>
                </Fact>
              )}
            </div>

            <ReachOut email={open.email} phone={open.phone} subject={open.form === "newsletter" ? "CTM newsletter" : "Your enquiry with CTM"} />

            {open.form !== "newsletter" && <SenderChecks country={open.country} verifiedBy={open.verifiedBy} crm={open.crm} busy={busy} onResend={resendCrm} />}

            {open.message ? <MessageNote>{open.message}</MessageNote> : open.form === "newsletter" && <p className="text-[14px] text-(--d-ink-2)">Signed up for the fortnightly notes from the blog.</p>}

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
        title={`Delete ${confirmDelete ? who(confirmDelete) : ""}'s enquiry?`}
        confirmLabel="Yes, delete"
        busy={busy}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={remove}
      >
        It&apos;s removed for good, with your team note.
      </ConfirmDialog>

      <Toast toast={toast} />
    </div>
  );
}
