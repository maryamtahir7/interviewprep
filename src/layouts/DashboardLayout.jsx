"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { EmptyState, LoadingState, PrimaryButton } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { homeForRole, roleNav } from "@/config/navigation";

/**
 * Client-side shell for one role's area. Server middleware and API routes
 * enforce authentication and role authorization on every request.
 */
export function DashboardLayout({ role, children }) {
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const signedOut = status === "ready" && !user;

  useEffect(() => {
    if (signedOut) router.replace("/login");
  }, [signedOut, router]);

  if (status === "loading" || signedOut) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-10">
        <LoadingState variant="page" label="Loading your workspace" />
      </div>
    );
  }

  if (user.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <EmptyState
          icon={ShieldAlert}
          title="You don't have access to this area"
          description={`This section is for ${roleNav[role].label.toLowerCase()} accounts. You are signed in as ${roleNav[user.role]?.label.toLowerCase() ?? user.role}.`}
          action={<PrimaryButton to={homeForRole(user.role)}>Back to my dashboard</PrimaryButton>}
          className="max-w-md"
        />
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    toast.success("You have been logged out.");
    router.push("/login");
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <DashboardSidebar role={role} onLogout={handleLogout} />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader role={role} user={user} />
          <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
            <div className="mx-auto w-full max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
