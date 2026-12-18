"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Modal, PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, PasswordInput } from "@/components/forms";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { authService } from "@/services/authService";
import { homeForRole } from "@/config/navigation";
import { email, required, validate } from "@/utils/validation";
import { cn } from "@/lib/utils";

const loginRoles = [
  { role: "user", label: "Student", icon: GraduationCap },
  { role: "worker", label: "Reviewer", icon: UserCheck },
  { role: "admin", label: "Admin", icon: ShieldCheck },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState("user");
  const [remember, setRemember] = useState(true);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetResult, setResetResult] = useState(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const form = useForm(
    { email: "", password: "" },
    { email: [required("Email"), email()], password: [required("Password")] },
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError("");
    try {
      const account = await login({ ...values, role, remember });
      toast.success(`Welcome back, ${account.name.split(" ")[0]}.`);
      router.push(homeForRole(account.role));
    } catch (error) {
      setFormError(error.message || "We couldn't sign you in. Please try again.");
    }
  });

  const sendReset = async (event) => {
    event.preventDefault();
    const errors = validate({ email: resetEmail }, { email: [required("Email"), email()] });
    if (errors.email) return setResetError(errors.email);
    setResetBusy(true);
    try {
      const res = await authService.requestPasswordReset(resetEmail);
      setResetResult(res);
      toast.success(res.message || "Password reset processed.");
    } catch (err) {
      setResetError(err.message || "Unable to request password reset.");
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to open your Student, Reviewer, or Admin workspace."
      footer={<>New to InterviewPrep AI? <Link href="/register" className="font-semibold text-foreground underline underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <fieldset className="rounded-2xl border border-dashed border-terracotta/60 bg-accent/50 p-4">
          <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">Select account role</legend>
          <p className="mb-3 text-xs text-muted-foreground">Choose the workspace you want to sign in to. Credentials are verified on the server.</p>
          <div className="grid grid-cols-3 gap-2">
            {loginRoles.map(({ role: value, label, icon: Icon }) => (
              <label key={value} className={cn(
                "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                role === value ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-primary/40",
              )}>
                <input type="radio" name="login-role" value={value} checked={role === value} onChange={() => { setRole(value); setFormError(""); }} className="sr-only" />
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <FormInput label="Email" type="email" autoComplete="email" required {...form.field("email")} />
        <PasswordInput label="Password" autoComplete="current-password" required {...form.field("password")} />

        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-foreground">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 cursor-pointer rounded accent-(--forest)" />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => {
              setResetEmail(form.values.email);
              setResetError("");
              setResetResult(null);
              setResetOpen(true);
            }}
            className="cursor-pointer font-semibold text-foreground underline underline-offset-4"
          >
            Forgot password?
          </button>
        </div>

        {formError && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{formError}</p>}
        <PrimaryButton type="submit" size="lg" loading={form.submitting} className="w-full">
          Login as {loginRoles.find((r) => r.role === role)?.label}
        </PrimaryButton>
      </form>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset your password" description="Enter your email address to request a password reset link." size="sm">
        <form onSubmit={sendReset} noValidate className="space-y-5">
          <FormInput label="Email" type="email" value={resetEmail} error={resetError} onChange={(event) => { setResetEmail(event.target.value); setResetError(""); }} required />
          {resetResult && (
            <div className="rounded-xl border border-sage/50 bg-secondary p-3 text-xs text-foreground space-y-2">
              <p>{resetResult.message}</p>
              {resetResult.devResetUrl && (
                <p>
                  <span className="font-semibold">Dev reset link: </span>
                  <Link href={resetResult.devResetUrl.replace(/^https?:\/\/[^/]+/, "")} className="underline break-all" onClick={() => setResetOpen(false)}>
                    Open reset password page
                  </Link>
                </p>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <SecondaryButton size="sm" onClick={() => setResetOpen(false)}>Close</SecondaryButton>
            <PrimaryButton type="submit" size="sm" loading={resetBusy}>Request reset</PrimaryButton>
          </div>
        </form>
      </Modal>
    </AuthLayout>
  );
}
