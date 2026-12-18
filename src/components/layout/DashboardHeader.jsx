"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar } from "@/components/common";
import { roleNav } from "@/config/navigation";

export function DashboardHeader({ role, user }) {
  const pathname = usePathname();
  const nav = roleNav[role];
  const current = [...nav.items].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="size-10 rounded-xl border bg-card text-foreground hover:bg-secondary" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{current?.title ?? nav.label}</p>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{nav.label} workspace</p>
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="hidden min-w-0 text-right sm:block">
          <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <Avatar name={user.name} avatarUrl={user.avatarUrl} />
      </div>
    </header>
  );
}
