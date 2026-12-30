import type { IconName, TileTone } from "../components/ui";

/** Sidebar routes of the admin dashboard. */

export type DashboardNavItem = {
  href: string;
  label: string;
  /** The short name under the phone tab bar. */
  short: string;
  icon: IconName;
  tone: TileTone;
  /** One line under it in the Overview's quick navigation. */
  text: string;
  /** Only shown to admins. */
  adminOnly?: boolean;
};

export const DASHBOARD_HOME = "/admin-dashboard";

export const dashboardNav: DashboardNavItem[] = [
  { href: DASHBOARD_HOME, label: "Overview", short: "Home", icon: "grid", tone: "accent", text: "Today at a glance" },
  { href: `${DASHBOARD_HOME}/blogs`, label: "Blogs", short: "Blogs", icon: "pen", tone: "gold", text: "Write, edit and publish" },
  { href: `${DASHBOARD_HOME}/analytics`, label: "Website analytics", short: "Analytics", icon: "trend", tone: "blue", text: "Calls, WhatsApp and visits", adminOnly: true },
  { href: `${DASHBOARD_HOME}/enquiries`, label: "Contact enquiries", short: "Enquiries", icon: "inbox", tone: "green", text: "Leads from the forms", adminOnly: true },
  { href: `${DASHBOARD_HOME}/applications`, label: "Career applications", short: "Careers", icon: "briefcase", tone: "violet", text: "CVs sent through Careers", adminOnly: true },
  { href: `${DASHBOARD_HOME}/users`, label: "User management", short: "Users", icon: "users", tone: "accent", text: "Accounts and approvals", adminOnly: true },
];

/** The three sections in the phone tab bar (the rest is under More). */
export const tabBarFor = (isAdmin: boolean) => dashboardNav.filter((i) => (isAdmin ? ["Home", "Analytics", "Enquiries"] : ["Home", "Blogs"]).includes(i.short));
