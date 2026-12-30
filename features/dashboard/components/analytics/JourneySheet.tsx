"use client";

import Link from "next/link";
import type { JourneyResponse, JourneyStep } from "@/lib/visits/types";
import { clock, dateTime, duration, pageName, useReport } from "../../lib/analytics";
import { DetailSheet, Fact } from "../enquiries/InboxKit";
import { Icon, Spinner, buttonClasses } from "../ui";
import { ContactCounts, KINDS, KindIcon, LoadError, visitorName, visitSpan } from "./bits";

function stepText(s: JourneyStep) {
  if (s.kind === "page") return { title: `Opened ${pageName(s.path)}`, note: [`${duration(s.activeMs)} on this page`, s.depth ? `scrolled ${s.depth}%` : ""].filter(Boolean).join(" · ") };
  const what = s.kind === "call" || s.kind === "whatsapp" || s.kind === "email" || s.kind === "link" ? s.target : s.label || s.target || "a button";
  return { title: `${KINDS[s.kind].label} ${what}`, note: s.where ? `In ${s.where}` : "" };
}

/** One visit from its first page to its last, step by step. */
export function JourneySheet({ visitId, onOpen, onClose }: { visitId: string | null; onOpen: (id: string) => void; onClose: () => void }) {
  const { data: last, error, loading, reload } = useReport<JourneyResponse>(visitId ? `/api/admin/analytics/visits/${visitId}` : null);
  const data = last?.visit.id === visitId ? last : undefined;
  const v = data?.visit;
  const form = v?.visitor.enquiryId ? { href: `/admin-dashboard/enquiries?open=${v.visitor.enquiryId}`, label: "Open enquiry" } : v?.visitor.applicationId ? { href: `/admin-dashboard/applications?open=${v.visitor.applicationId}`, label: "Open application" } : null;

  return (
    <DetailSheet
      open={!!visitId}
      onClose={onClose}
      eyebrow="Visitor journey"
      title={v ? visitorName(v.visitor) : "Loading…"}
      footer={form && (
        <Link href={form.href} className={buttonClasses("secondary", "sm")}>
          {form.label} <Icon name="arrowRight" className="size-3.5" />
        </Link>
      )}
    >
      {error && !loading ? <LoadError message={error.message} onRetry={reload} /> : !v || !data ? (
        <div className="flex justify-center py-16 text-(--d-ink-3)">
          <Spinner />
        </div>
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <Fact label="Started">{dateTime.format(new Date(v.startedAt))}</Fact>
            <Fact label="Time on website">{visitSpan(v)}</Fact>
            <Fact label="Came from">
              {v.source}
              {v.campaign && <span className="block text-[13px] text-(--d-ink-3)">Campaign: {v.campaign}</span>}
            </Fact>
            <Fact label="Contacted by">
              <ContactCounts calls={v.calls} whatsapps={v.whatsapps} forms={v.forms} />
            </Fact>
            <Fact label="Device">{[v.browser, v.os].filter(Boolean).join(" on ") || v.device}</Fact>
            <Fact label="Location">{v.place || "Unknown"}</Fact>
          </div>

          <section>
            <h3 className="text-[15px] font-semibold text-(--d-ink)">What they did</h3>
            <ol className="mt-4">
              {data.steps.map((s) => {
                const { title, note } = stepText(s);
                return (
                  <li key={s.id} className="group relative flex gap-3 pb-5 last:pb-0">
                    <span aria-hidden="true" className="absolute top-8 bottom-0 left-4 w-px bg-(color:--d-line) group-last:hidden" />
                    <KindIcon kind={s.kind} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] leading-snug font-medium break-words text-(--d-ink)">{title}</p>
                      {note && <p className="text-[13px] text-(--d-ink-3)">{note}</p>}
                    </div>
                    <time dateTime={s.at} className="shrink-0 text-[12.5px] text-(--d-ink-3) tabular-nums">
                      {clock.format(new Date(s.at))}
                    </time>
                  </li>
                );
              })}
            </ol>
          </section>

          {data.others.length > 0 && (
            <section>
              <h3 className="text-[15px] font-semibold text-(--d-ink)">Their other visits</h3>
              <p className="mt-0.5 text-[13px] text-(--d-ink-3)">
                {data.lifetime.visits} visits and {duration(data.lifetime.activeMs)} on the website in all
              </p>
              <ul className="mt-3 divide-y divide-(--d-rule) rounded-lg border border-(--d-line)">
                {data.others.map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => onOpen(o.id)} className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-left text-[13.5px] text-(--d-ink) hover:bg-(color:--d-hover)">
                      <span>
                        {dateTime.format(new Date(o.startedAt))}
                        <span className="block text-[13px] text-(--d-ink-3)">{visitSpan(o)}</span>
                      </span>
                      <ContactCounts calls={o.calls} whatsapps={o.whatsapps} forms={o.forms} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </DetailSheet>
  );
}
