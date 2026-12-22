/** Client for the admin enquiry + career application APIs. Never throws: failures come back as { ok: false, message }. */

import type { ApplicationStatus, ContactForm, EnquiryStatus } from "@/lib/enquiry/rules";
import { call, jsonInit } from "./request";

type Paging = { page: number; limit: number; total: number; pages: number };

/** The copy sent to the RMW CRM. */
export type CrmState = { status: "pending" | "sent" | "failed" | "skipped"; leadId: string | null; error: string | null; attempts: number; sentAt: string | null };
type Sender = { country: string; verifiedBy: "sms" | "email" | null; crm: CrmState };

export type DashboardEnquiry = Sender & {
  id: string;
  form: ContactForm;
  name: string;
  phone: string;
  email: string;
  service: string;
  serviceLabel: string;
  message: string;
  page: string;
  sourceTitle: string;
  status: EnquiryStatus;
  adminNote: string;
  handledBy: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type EnquiriesResponse = {
  enquiries: DashboardEnquiry[];
  counts: Record<"all" | EnquiryStatus, number>;
  formCounts: Record<"all" | ContactForm, number>;
  pagination: Paging;
};

export type DashboardApplication = Sender & {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: string;
  note: string;
  resume: { fileName: string; size: number; url: string };
  status: ApplicationStatus;
  adminNote: string;
  handledBy: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ApplicationsResponse = {
  applications: DashboardApplication[];
  counts: Record<"all" | ApplicationStatus, number>;
  positions: string[];
  pagination: Paging;
};

const query = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== "all") search.set(k, String(v));
  return search.toString();
};

export const fetchEnquiries = (p: { form: string; status: string; q: string; page: number; limit?: number }) =>
  call<EnquiriesResponse>(`/api/admin/enquiries?${query({ form: p.form, status: p.status, q: p.q.trim(), page: p.page, limit: p.limit ?? 12 })}`);

export const updateEnquiry = (id: string, patch: { status?: EnquiryStatus; adminNote?: string }) =>
  call<{ message: string; enquiry: DashboardEnquiry }>(`/api/admin/enquiries/${id}`, jsonInit("PATCH", patch));

export const resendEnquiryToCrm = (id: string) => call<{ message: string; enquiry: DashboardEnquiry }>(`/api/admin/enquiries/${id}`, jsonInit("PATCH", { syncCrm: true }));

export const deleteEnquiry = (id: string) => call<{ message: string; id: string }>(`/api/admin/enquiries/${id}`, { method: "DELETE" });

export const fetchApplications = (p: { status: string; position: string; q: string; page: number; limit?: number }) =>
  call<ApplicationsResponse>(`/api/admin/applications?${query({ status: p.status, position: p.position, q: p.q.trim(), page: p.page, limit: p.limit ?? 12 })}`);

export const updateApplication = (id: string, patch: { status?: ApplicationStatus; adminNote?: string }) =>
  call<{ message: string; application: DashboardApplication }>(`/api/admin/applications/${id}`, jsonInit("PATCH", patch));

export const resendApplicationToCrm = (id: string) => call<{ message: string; application: DashboardApplication }>(`/api/admin/applications/${id}`, jsonInit("PATCH", { syncCrm: true }));

export const deleteApplication = (id: string) => call<{ message: string; id: string }>(`/api/admin/applications/${id}`, { method: "DELETE" });
