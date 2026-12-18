"use client";

import { DashboardLayout } from "@/layouts/DashboardLayout";

export default function WorkerDashboardLayout({ children }) {
  return <DashboardLayout role="worker">{children}</DashboardLayout>;
}
