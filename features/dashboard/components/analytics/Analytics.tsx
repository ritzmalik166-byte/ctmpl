"use client";

import { useEffect, useState } from "react";
import type { SummaryResponse } from "@/lib/visits/types";
import { addDays, daysIn, rangeLabel, todayInIndia, useReport } from "../../lib/analytics";
import { useDashboardUser } from "../DashboardContext";
import { FolderTabs } from "../enquiries/InboxKit";
import { Button, Card, Icon, Notice, PageHeader, Spinner, Switch } from "../ui";
import { LoadError } from "./bits";
import { JourneySheet } from "./JourneySheet";
import { ClicksTab, VisitsTab } from "./ListTabs";
import { RangePicker, type Picked } from "./RangePicker";
import { SummaryTab } from "./SummaryTab";

type Tab = "summary" | "clicks" | "visits";

/** Website analytics: call and WhatsApp clicks, visits, time per page and each visitor's journey. Admins only. */
export function Analytics() {
  const isAdmin = useDashboardUser().role === "admin";
  const [today, setToday] = useState("");
  const [range, setRange] = useState<Picked | null>(null);
  const [tab, setTab] = useState<Tab>("summary");
  const [byMonth, setByMonth] = useState(false);
  const [team, setTeam] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const now = todayInIndia();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today's date is only known in the browser
    setToday(now);
    setRange({ mode: "7d", from: addDays(now, -6), to: now });
  }, []);

  const long = !!range && daysIn(range) > 31;
  const query = range ? `from=${range.from}&to=${range.to}${team ? "&team=1" : ""}` : "";
  const summary = useReport<SummaryResponse>(isAdmin && range && tab === "summary" ? `/api/admin/analytics?${query}${long && byMonth ? "&by=month" : ""}` : null);

  if (!isAdmin) {
    return (
      <Card>
        <Notice icon="shield" title="Admins only" text="Ask an admin if you need the website's numbers." />
      </Card>
    );
  }

  return (
    <div className="animate-[rise-in_0.4s_ease-out] space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Website"
        icon="trend"
        title="Website analytics"
        description="Who clicked call or WhatsApp, when and from which page, and how people move through the website."
        actions={
          tab === "summary" && (
            <Button onClick={summary.reload} disabled={summary.loading}>
              {summary.loading ? <Spinner /> : <Icon name="refresh" className="size-4" />} Refresh
            </Button>
          )
        }
      />

      {!range ? (
        <div className="flex justify-center py-16 text-(--d-ink-3)">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <RangePicker value={range} today={today} onChange={setRange} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-(--d-ink-2)">
              {long && tab === "summary" && (
                <span className="flex items-center gap-2">
                  Month wise <Switch label="Show the charts month wise" checked={byMonth} onChange={setByMonth} tone="accent" />
                </span>
              )}
              <span className="flex items-center gap-2" title="Visits by people signed in to this dashboard">
                Include our team <Switch label="Include visits by our team" checked={team} onChange={setTeam} tone="accent" />
              </span>
            </div>
          </div>

          <div>
            <FolderTabs<Tab>
              label="Reports"
              value={tab}
              onChange={setTab}
              tabs={[
                { key: "summary", label: "Summary", tab: "" },
                { key: "clicks", label: "Call & WhatsApp clicks", tab: "" },
                { key: "visits", label: "Visitor journeys", tab: "" },
              ]}
            />
            <p className="mt-3 text-[13px] text-(--d-ink-3)">{rangeLabel(range)}, India time</p>
          </div>

          {/* key: new dates start their list from page 1 */}
          {tab === "clicks" && <ClicksTab key={query} query={query} onOpen={setOpen} />}
          {tab === "visits" && <VisitsTab key={query} query={query} onOpen={setOpen} />}
          {tab === "summary" &&
            (summary.error ? (
              <Card>
                <LoadError message={summary.error.message} onRetry={summary.reload} />
              </Card>
            ) : summary.data ? (
              <div className={summary.loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
                <SummaryTab data={summary.data} />
              </div>
            ) : (
              <div className="flex justify-center py-16 text-(--d-ink-3)">
                <Spinner />
              </div>
            ))}
        </>
      )}

      <JourneySheet visitId={open} onOpen={setOpen} onClose={() => setOpen(null)} />
    </div>
  );
}
