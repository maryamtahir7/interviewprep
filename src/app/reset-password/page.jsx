"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AuthLayout } from "@/layouts/AuthLayout";
import { PrimaryButton } from "@/components/common";
import { PasswordInput } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { authService } from "@/services/authService";
import { matches, required, strongPassword } from "@/utils/validation";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const [formError, setFormError] = useState("");

  const form = useForm(
    { password: "", confirmPassword: "" },
    {
      password: [required("New password"), strongPassword()],
      confirmPassword: [required("Confirm password"), matches("password", "Passwords do not match.")],
    },
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError("");
    if (!token) {
      setFormError("Missing reset token. Please request a new reset link.");
      return;
    }
    try {
      await authService.resetPassword({ token, ...values });
      toast.success("Password reset successfully. Please sign in.");
      router.push("/login");
    } catch (err) {
      setFormError(err.message || "Unable to reset password.");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <PasswordInput label="New password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." required {...form.field("password")} />
      <PasswordInput label="Confirm password" autoComplete="new-password" required {...form.field("confirmPassword")} />
      {formError && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{formError}</p>}
      <PrimaryButton type="submit" size="lg" loading={form.submitting} className="w-full">Reset password</PrimaryButton>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Choose a new password"
      description="Enter a strong password for your InterviewPrep AI account."
      footer={<><Link href="/login" className="font-semibold text-foreground underline underline-offset-4">Back to login</Link></>}
    >
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
