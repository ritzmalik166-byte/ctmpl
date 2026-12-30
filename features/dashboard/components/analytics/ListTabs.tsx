"use client";

import { useState } from "react";
import type { ClicksResponse, VisitsResponse } from "@/lib/visits/types";
import { dateTime, useReport } from "../../lib/analytics";
import { ChipRow, Pager, SkeletonList } from "../enquiries/InboxKit";
import { Avatar, Badge, Card, Notice } from "../ui";
import { ContactCounts, KINDS, KindIcon, LoadError, PagePath, visitFacts, visitorName, visitSpan } from "./bits";

type ListProps = { query: string; onOpen: (visitId: string) => void };

const rowClass = "grid w-full cursor-pointer items-center gap-x-4 gap-y-1.5 px-5 py-3.5 text-left transition-colors hover:bg-(color:--d-hover) focus-visible:bg-(color:--d-hover) focus-visible:outline-none";

/** Every call / WhatsApp click: who, when, from which page. A row opens the visit. */
export function ClicksTab({ query, onOpen }: ListProps) {
  const [type, setType] = useState<"all" | "call" | "whatsapp">("all");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useReport<ClicksResponse>(`/api/admin/analytics/clicks?${query}&type=${type}&page=${page}`);
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-(--d-line) px-5 py-4">
        <ChipRow
          label="Type of click"
          value={type}
          onChange={(k) => {
            setType(k);
            setPage(1);
          }}
          options={[
            { key: "all", label: "All clicks", count: data?.counts.all },
            { key: "call", label: "Calls", count: data?.counts.call },
            { key: "whatsapp", label: "WhatsApp", count: data?.counts.whatsapp },
          ]}
        />
      </div>
      {error ? <LoadError message={error.message} onRetry={reload} /> : !data ? <SkeletonList /> : data.clicks.length === 0 ? (
        <Notice icon="phone" title="No clicks in these dates" text="When someone taps a call or WhatsApp button, it shows here with their page and time." />
      ) : (
        <ul className={loading ? "divide-y divide-(--d-rule) opacity-60" : "divide-y divide-(--d-rule)"}>
          {data.clicks.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => onOpen(c.visitId)} className={`${rowClass} grid-cols-[32px_minmax(0,1fr)] lg:grid-cols-[32px_minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_130px]`}>
                <KindIcon kind={c.kind} />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-medium text-(--d-ink)">{visitorName(c.visitor)}</span>
                  <span className="block truncate text-[13px] text-(--d-ink-3)">{visitFacts(c)}</span>
                </span>
                <span className="col-start-2 min-w-0 text-[13.5px] text-(--d-ink) lg:col-start-auto">
                  <PagePath path={c.path} />
                  <span className="block truncate text-[13px] text-(--d-ink-3)">
                    {KINDS[c.kind].label} {c.target}
                    {c.where && ` in ${c.where}`}
                  </span>
                </span>
                <span className="col-start-2 lg:col-start-auto" title="This visitor's clicks in these dates">
                  <ContactCounts calls={c.calls} whatsapps={c.whatsapps} />
                </span>
                <span className="col-start-2 text-[13px] text-(--d-ink-2) tabular-nums lg:col-start-auto lg:text-right">{dateTime.format(new Date(c.at))}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data && !error && <Pager pagination={data.pagination} loading={loading} onPage={setPage} />}
    </Card>
  );
}

/** Every visit, with its time and pages. A row opens the journey. */
export function VisitsTab({ query, onOpen }: ListProps) {
  const [show, setShow] = useState<"all" | "call" | "whatsapp" | "form">("all");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useReport<VisitsResponse>(`/api/admin/analytics/visits?${query}&show=${show}&page=${page}`);
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-(--d-line) px-5 py-4">
        <ChipRow
          label="Which visits"
          value={show}
          onChange={(k) => {
            setShow(k);
            setPage(1);
          }}
          options={[
            { key: "all", label: "All visits" },
            { key: "call", label: "Clicked call" },
            { key: "whatsapp", label: "Clicked WhatsApp" },
            { key: "form", label: "Sent a form" },
          ]}
        />
      </div>
      {error ? <LoadError message={error.message} onRetry={reload} /> : !data ? <SkeletonList /> : data.visits.length === 0 ? (
        <Notice icon="users" title="No visits to show" text="Try other dates or another filter." />
      ) : (
        <ul className={loading ? "divide-y divide-(--d-rule) opacity-60" : "divide-y divide-(--d-rule)"}>
          {data.visits.map((v) => (
            <li key={v.id}>
              <button type="button" onClick={() => onOpen(v.id)} className={`${rowClass} grid-cols-[40px_minmax(0,1fr)] lg:grid-cols-[40px_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,0.9fr)_130px]`}>
                <Avatar name={visitorName(v.visitor)} />
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[14px] font-medium text-(--d-ink)">
                    <span className="truncate">{visitorName(v.visitor)}</span>
                    {v.visitNo > 1 && (
                      <Badge tone="gray" dot={false}>
                        Visit {v.visitNo}
                      </Badge>
                    )}
                  </span>
                  <span className="block truncate text-[13px] text-(--d-ink-3)">{visitFacts(v)}</span>
                </span>
                <span className="col-start-2 min-w-0 text-[13.5px] text-(--d-ink) lg:col-start-auto">
                  <span className="block truncate">{visitSpan(v)}</span>
                  <span className="flex min-w-0 gap-1 text-[13px] text-(--d-ink-3)">
                    Started on <PagePath path={v.landing} />
                  </span>
                </span>
                <span className="col-start-2 lg:col-start-auto">
                  <ContactCounts calls={v.calls} whatsapps={v.whatsapps} forms={v.forms} />
                </span>
                <span className="col-start-2 text-[13px] text-(--d-ink-2) tabular-nums lg:col-start-auto lg:text-right">{dateTime.format(new Date(v.startedAt))}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data && !error && <Pager pagination={data.pagination} loading={loading} onPage={setPage} />}
    </Card>
  );
}
