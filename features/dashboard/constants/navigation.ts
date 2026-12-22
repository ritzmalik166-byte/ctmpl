import type { IconName } from "../components/ui";

/** Sidebar routes of the admin dashboard. */

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Only shown to admins. */
  adminOnly?: boolean;
};

export const DASHBOARD_HOME = "/admin-dashboard";

export const dashboardNav: DashboardNavItem[] = [
  { href: DASHBOARD_HOME, label: "Overview", icon: "grid" },
  { href: `${DASHBOARD_HOME}/blogs`, label: "Blogs", icon: "pen" },
  { href: `${DASHBOARD_HOME}/enquiries`, label: "Contact enquiries", icon: "inbox", adminOnly: true },
  { href: `${DASHBOARD_HOME}/applications`, label: "Career applications", icon: "briefcase", adminOnly: true },
  { href: `${DASHBOARD_HOME}/users`, label: "User management", icon: "users", adminOnly: true },
];
