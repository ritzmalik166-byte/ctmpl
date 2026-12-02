/** Client for the admin user-management API. Never throws: failures come back as { ok: false, message }. */

import { call } from "./request";

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  number: string;
  role: "admin" | "editor" | string;
  profilePicture: string | null;
  isActive: boolean;
  emailVerified: boolean;
  numberVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
};

export type UserStatusFilter = "all" | "active" | "pending";

export type UsersResponse = {
  users: DashboardUser[];
  counts: { all: number; active: number; pending: number; admins: number };
  pagination: { page: number; limit: number; total: number; pages: number };
  currentUserId: string;
};

export function fetchUsers(params: { status: UserStatusFilter; q: string; page: number; limit?: number }) {
  const search = new URLSearchParams({ status: params.status, page: String(params.page), limit: String(params.limit ?? 10) });
  if (params.q.trim()) search.set("q", params.q.trim());
  return call<UsersResponse>(`/api/admin/users?${search}`);
}

export function setUserActive(id: string, isActive: boolean) {
  return call<{ message: string; user: DashboardUser }>(`/api/admin/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isActive }),
  });
}

export function deleteUser(id: string) {
  return call<{ message: string; id: string }>(`/api/admin/users/${id}`, { method: "DELETE" });
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
}
