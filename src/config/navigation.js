// Single source of truth for navigation and which role may open which area.
import {
  LayoutDashboard, UserRound, ClipboardList, Sparkles, MessagesSquare, History, LineChart, Settings,
  Users, UserCog, BriefcaseBusiness, Library, CalendarClock, BarChart3, ListChecks, FileQuestion, PenLine,
} from "lucide-react";

export const publicNav = [
  { title: "Home", to: "/" },
  { title: "Features", to: "/features" },
  { title: "About", to: "/about" },
  { title: "Contact", to: "/contact" },
];

export const roleNav = {
  user: {
    label: "Student",
    home: "/dashboard",
    items: [
      { title: "Overview", to: "/dashboard", icon: LayoutDashboard },
      { title: "My Profile", to: "/dashboard/profile", icon: UserRound },
      { title: "Prepare for Interview", to: "/dashboard/prepare", icon: ClipboardList },
      { title: "Generate Questions", to: "/dashboard/questions", icon: Sparkles },
      { title: "Mock Interview", to: "/dashboard/interview", icon: MessagesSquare },
      { title: "Interview History", to: "/dashboard/history", icon: History },
      { title: "Performance Analytics", to: "/dashboard/analytics", icon: LineChart },
      { title: "Settings", to: "/dashboard/settings", icon: Settings },
    ],
  },
  admin: {
    label: "Admin",
    home: "/admin",
    items: [
      { title: "Overview", to: "/admin", icon: LayoutDashboard },
      { title: "Manage Users", to: "/admin/users", icon: Users },
      { title: "Manage Workers", to: "/admin/workers", icon: UserCog },
      { title: "Job Roles", to: "/admin/roles", icon: BriefcaseBusiness },
      { title: "Question Bank", to: "/admin/questions", icon: Library },
      { title: "Interview Sessions", to: "/admin/sessions", icon: CalendarClock },
      { title: "Reports & Analytics", to: "/admin/reports", icon: BarChart3 },
      { title: "Settings", to: "/admin/settings", icon: Settings },
    ],
  },
  worker: {
    label: "Reviewer",
    home: "/worker",
    items: [
      { title: "Overview", to: "/worker", icon: LayoutDashboard },
      { title: "Assigned Sessions", to: "/worker/sessions", icon: ListChecks },
      { title: "Question Sets", to: "/worker/questions", icon: FileQuestion },
      { title: "Answer Evaluations", to: "/worker/evaluations", icon: PenLine },
      { title: "Review History", to: "/worker/history", icon: History },
      { title: "Profile", to: "/worker/profile", icon: UserRound },
    ],
  },
};

export const roles = Object.keys(roleNav);

export const homeForRole = (role) => roleNav[role]?.home ?? "/login";

/** Which role owns a path, or null for public pages. */
export function roleForPath(pathname) {
  return roles.find((role) => {
    const home = roleNav[role].home;
    return pathname === home || pathname.startsWith(`${home}/`);
  }) ?? null;
}

/** Each role may only open its own area; public pages are open to everyone. */
export function canAccess(role, pathname) {
  const owner = roleForPath(pathname);
  return owner === null || owner === role;
}
