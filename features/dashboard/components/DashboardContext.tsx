"use client";

import { createContext, useContext, type ReactNode } from "react";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  number: string;
  role: string;
  isActive: boolean;
};

const DashboardUserContext = createContext<SessionUser | null>(null);

export function DashboardUserProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <DashboardUserContext.Provider value={user}>{children}</DashboardUserContext.Provider>;
}

/** The logged-in user (always set inside the dashboard). */
export function useDashboardUser(): SessionUser {
  const user = useContext(DashboardUserContext);
  if (!user) throw new Error("useDashboardUser must be used inside the dashboard");
  return user;
}
