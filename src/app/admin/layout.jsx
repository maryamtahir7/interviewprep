"use client";

import { DashboardLayout } from "@/layouts/DashboardLayout";

export default function AdminDashboardLayout({ children }) {
  return <DashboardLayout role="admin">{children}</DashboardLayout>;
}
