"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Info, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/layouts/AuthLayout";
import { PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, FormSelect, PasswordInput } from "@/components/forms";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { userService } from "@/services/userService";
import { educationLevels, fields, jobRoleOptions } from "@/data/mockQuestions";
import { email, matches, minLength, required, strongPassword } from "@/utils/validation";
import { cn } from "@/lib/utils";

const signupRoles = [
  { role: "user", label: "Student", icon: GraduationCap },
  { role: "worker", label: "Reviewer", icon: UserCheck },
  { role: "admin", label: "Admin", icon: ShieldCheck },
];

const rules = {
  fullName: [required("Full name"), minLength("Full name", 2)],
  email: [required("Email"), email()],
  password: [required("Password"), strongPassword()],
  confirmPassword: [required("Confirm password"), matches("password", "Passwords do not match.")],
  educationLevel: [required("Education level")],
  fieldOfStudy: [required("Field of study")],
  targetRole: [required("Target job role")],
};

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("user");
  const [formError, setFormError] = useState("");
  const rolesQuery = useServiceQuery(["public", "jobs"], userService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;

  const form = useForm(
    { fullName: "", email: "", password: "", confirmPassword: "", educationLevel: "", fieldOfStudy: "", targetRole: "" },
    rules,
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError("");
    try {
      const account = await register(values);
      toast.success(`Welcome, ${account.name.split(" ")[0]}! Your student account is ready.`);
      router.push("/dashboard");
    } catch (error) {
      setFormError(error.message || "We couldn't create your account. Please try again.");
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      description="Students can self-register below. Reviewer and Admin accounts are provisioned securely."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-foreground underline underline-offset-4">Login</Link></>}
    >
      <div className="space-y-5">
        <fieldset className="rounded-2xl border border-dashed border-terracotta/60 bg-accent/50 p-4">
          <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">Account type</legend>
          <div className="grid grid-cols-3 gap-2">
            {signupRoles.map(({ role: value, label, icon: Icon }) => (
              <label key={value} className={cn(
                "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                selectedRole === value ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-primary/40",
              )}>
                <input type="radio" name="register-role" value={value} checked={selectedRole === value} onChange={() => setSelectedRole(value)} className="sr-only" />
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {selectedRole === "user" ? (
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <FormInput label="Full name" autoComplete="name" required {...form.field("fullName")} />
            <FormInput label="Email" type="email" autoComplete="email" required {...form.field("email")} />
            <div className="grid gap-5 sm:grid-cols-2">
              <PasswordInput label="Password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." required {...form.field("password")} />
              <PasswordInput label="Confirm password" autoComplete="new-password" required {...form.field("confirmPassword")} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormSelect label="Education level" options={educationLevels} placeholder="Select level" required {...form.field("educationLevel")} />
              <FormSelect label="Field of study" options={fields} placeholder="Select field" required {...form.field("fieldOfStudy")} />
            </div>
            <FormSelect label="Target job role" options={availableRoles} placeholder="Select a role" required {...form.field("targetRole")} />
            {formError && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{formError}</p>}
            <PrimaryButton type="submit" size="lg" loading={form.submitting} className="w-full">Create Student account</PrimaryButton>
          </form>
        ) : selectedRole === "worker" ? (
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                <Info className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-sans text-base font-semibold text-foreground">Reviewer accounts are admin-provisioned</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  For security, Reviewer accounts cannot be created through public sign-up. An Administrator creates and activates Reviewer accounts from <strong>Admin → Manage Workers</strong>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <PrimaryButton to="/login" size="sm">Already have Reviewer credentials? Login</PrimaryButton>
              <SecondaryButton size="sm" onClick={() => setSelectedRole("user")}>Sign up as Student instead</SecondaryButton>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                <Info className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-sans text-base font-semibold text-foreground">Admin accounts cannot be self-registered</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Public sign-up is restricted to Student accounts to prevent privilege escalation. The initial Admin account is created securely via the server bootstrap (<code className="rounded bg-muted px-1.5 py-0.5 text-xs">npm run db:seed</code>).
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <PrimaryButton to="/login" size="sm">Go to Admin Login</PrimaryButton>
              <SecondaryButton size="sm" onClick={() => setSelectedRole("user")}>Sign up as Student instead</SecondaryButton>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
