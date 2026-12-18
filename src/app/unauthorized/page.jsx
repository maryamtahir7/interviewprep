"use client";

import { ShieldAlert } from "lucide-react";
import { EmptyState, PrimaryButton } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { homeForRole } from "@/config/navigation";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const backTo = user ? homeForRole(user.role) : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <EmptyState
        icon={ShieldAlert}
        title="You don't have access to this area"
        description="Your current account role does not have permission to open this workspace."
        action={<PrimaryButton to={backTo}>{user ? "Back to my dashboard" : "Sign in"}</PrimaryButton>}
        className="max-w-md"
      />
    </div>
  );
}
