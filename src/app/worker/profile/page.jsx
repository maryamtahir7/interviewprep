"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Avatar, Card, PageHeader, PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, FormTextarea } from "@/components/forms";
import { ThemeCard } from "@/components/dashboard/SettingsCards";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { userService } from "@/services/userService";
import { email, required } from "@/utils/validation";

export default function WorkerProfile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const form = useForm(user, { name: [required("Name")], email: [required("Email"), email()] });

  const save = form.handleSubmit(async (values) => {
    try {
      updateUser(
        await userService.updateProfile({
          name: values.name,
          email: values.email,
          specialty: values.specialty,
          bio: values.bio,
        }),
      );
      setEditing(false);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err?.message || "Profile could not be updated.");
    }
  });

  return (
    <>
      <PageHeader eyebrow="Account" title="Profile" description="Your reviewer details."
        actions={!editing && <PrimaryButton onClick={() => { form.reset(user); setEditing(true); }}><Pencil /> Edit profile</PrimaryButton>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card className="h-fit">
          <div className="flex flex-col items-center text-center">
            <Avatar name={user.name} avatarUrl={user.avatarUrl} size="lg" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">{user.name}</h2>
            <p className="break-all text-sm text-muted-foreground">{user.email}</p>
            <span className="mt-3 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">{user.experienceLevel || "Reviewer"}</span>
          </div>
        </Card>
        <div className="space-y-6">
          {editing ? (
            <Card title="Edit profile">
              <form onSubmit={save} noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput label="Full name" required {...form.field("name")} />
                  <FormInput label="Email" type="email" required {...form.field("email")} />
                </div>
                <FormInput label="Specialty" {...form.field("specialty")} />
                <FormTextarea label="Short bio" rows={3} {...form.field("bio")} />
                <div className="flex justify-end gap-2 border-t pt-5">
                  <SecondaryButton onClick={() => setEditing(false)}>Cancel</SecondaryButton>
                  <PrimaryButton type="submit" loading={form.submitting}>Save changes</PrimaryButton>
                </div>
              </form>
            </Card>
          ) : (
            <Card title="Reviewer details">
              <dl className="grid gap-5 sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Specialty</dt><dd className="mt-1 text-foreground">{user.specialty || "General"}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Level</dt><dd className="mt-1 text-foreground">{user.experienceLevel || "Reviewer"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">About</dt><dd className="mt-1 text-foreground">{user.bio || "No bio yet."}</dd></div>
              </dl>
              <ul className="mt-5 flex flex-wrap gap-2 border-t pt-5">
                {(user.skills ?? []).map((skill) => <li key={skill} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-foreground">{skill}</li>)}
              </ul>
            </Card>
          )}
          <ThemeCard />
        </div>
      </div>
    </>
  );
}
