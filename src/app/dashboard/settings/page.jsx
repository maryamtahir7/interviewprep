"use client";

import { toast } from "sonner";
import { AsyncView, Card, PageHeader, PrimaryButton } from "@/components/common";
import { FormInput } from "@/components/forms";
import { PasswordCard, ThemeCard, ToggleList } from "@/components/dashboard/SettingsCards";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { userService } from "@/services/userService";
import { email, required } from "@/utils/validation";

const notifications = [
  { key: "emailSummary", label: "Weekly progress summary", description: "A short email with your scores for the week." },
  { key: "practiceReminders", label: "Practice reminders", description: "A nudge when you haven't practised for a few days." },
  { key: "reviewerFeedback", label: "Reviewer feedback", description: "Tell me when a reviewer adds feedback to a session." },
  { key: "productUpdates", label: "Product updates", description: "News about new features." },
];

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const prefs = useServiceQuery(["user", "preferences"], userService.getPreferences);
  const form = useForm({ name: user.name, email: user.email }, { name: [required("Name")], email: [required("Email"), email()] });

  const saveAccount = form.handleSubmit(async (values) => {
    try {
      updateUser(await userService.updateProfile(values));
      toast.success("Account details updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update account details.");
    }
  });

  const togglePref = async (key, checked) => {
    try {
      await userService.updatePreferences({ [key]: checked });
      await prefs.refetch();
      toast.success("Notification preference updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update preference.");
    }
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" description="Manage your account, password, notifications and appearance." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Account settings" className="h-fit">
          <form onSubmit={saveAccount} noValidate className="space-y-5">
            <FormInput label="Full name" required {...form.field("name")} />
            <FormInput label="Email" type="email" required {...form.field("email")} />
            <div className="flex justify-end"><PrimaryButton type="submit" loading={form.submitting}>Save changes</PrimaryButton></div>
          </form>
        </Card>
        <PasswordCard />
        <Card title="Notification preferences">
          <AsyncView query={prefs} loading="block">
            {(values) => <ToggleList items={notifications} values={values} onChange={togglePref} />}
          </AsyncView>
        </Card>
        <div className="h-fit"><ThemeCard /></div>
      </div>
    </>
  );
}
