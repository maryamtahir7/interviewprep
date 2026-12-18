"use client";

import { DashboardLayout } from "@/layouts/DashboardLayout";

export default function UserDashboardLayout({ children }) {
  return <DashboardLayout role="user">{children}</DashboardLayout>;
}
