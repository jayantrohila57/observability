import {
  ActivityIcon,
  ArchiveIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  type LucideIcon,
} from "lucide-react";

export type AppNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip: string;
  /** Short line for home workspace cards and similar surfaces. */
  summary: string;
};

export const appNavItems: AppNavItem[] = [
  {
    href: "/overview",
    label: "Overview",
    icon: LayoutDashboardIcon,
    tooltip: "Overview",
    summary: "Trends, KPIs, and workload health",
  },
  {
    href: "/todos",
    label: "Todos",
    icon: ListTodoIcon,
    tooltip: "Todos",
    summary: "Manage tasks, filters, and bulk actions",
  },
  {
    href: "/activity",
    label: "Activity",
    icon: ActivityIcon,
    tooltip: "Activity",
    summary: "Recent changes and audit-style feed",
  },
  {
    href: "/archive",
    label: "Archive",
    icon: ArchiveIcon,
    tooltip: "Archive",
    summary: "Completed tasks out of the way",
  },
];

/** Workspace cards on home (layout matches design). */
export const homeWorkspaceNavItems: AppNavItem[] = [
  appNavItems[0],
  appNavItems[2],
  appNavItems[3],
  appNavItems[1],
];

export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getAppRouteBreadcrumb(pathname: string): string {
  if (pathname === "/") {
    return "Home";
  }
  if (pathname === "/todos" || pathname.startsWith("/todos/")) {
    return "Todos";
  }
  if (pathname === "/overview" || pathname.startsWith("/overview/")) {
    return "Overview";
  }
  if (pathname === "/activity" || pathname.startsWith("/activity/")) {
    return "Activity";
  }
  if (pathname === "/archive" || pathname.startsWith("/archive/")) {
    return "Archive";
  }
  return "Home";
}
