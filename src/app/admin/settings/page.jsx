"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AsyncView, Card, PageHeader, PrimaryButton } from "@/components/common";
import { FormInput, FormSelect } from "@/components/forms";
import { PasswordCard, ThemeCard, ToggleList } from "@/components/dashboard/SettingsCards";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { questionCounts } from "@/data/mockQuestions";
import { email, required } from "@/utils/validation";

const platformToggles = [
  { key: "registrations", label: "Allow new registrations", description: "Let new students create accounts." },
  { key: "humanReview", label: "Human review of sessions", description: "Send selected sessions to workers for review." },
  { key: "autoFlag", label: "Auto-flag unclear AI questions", description: "Hold generated questions for quality review." },
];

function AdminSettingsForm({ initial }) {
  const [toggles, setToggles] = useState({
    registrations: initial.registrations,
    humanReview: initial.humanReview,
    autoFlag: initial.autoFlag,
  });

  const form = useForm(
    {
      platformName: initial.platformName,
      supportEmail: initial.supportEmail,
      defaultCount: initial.defaultCount,
    },
    { platformName: [required("Platform name")], supportEmail: [required("Support email"), email()] },
  );

  useEffect(() => {
    setToggles({
      registrations: initial.registrations,
      humanReview: initial.humanReview,
      autoFlag: initial.autoFlag,
    });
  }, [initial]);

  const save = form.handleSubmit(async (values) => {
    try {
      await adminService.updateSettings(values);
      toast.success("Platform settings saved.");
    } catch (err) {
      toast.error(err?.message || "Could not save platform settings.");
    }
  });

  const handleToggle = async (key, checked) => {
    setToggles((t) => ({ ...t, [key]: checked }));
    try {
      await adminService.updateSettings({ [key]: checked });
      toast.success("Platform control updated.");
    } catch (err) {
      setToggles((t) => ({ ...t, [key]: !checked }));
      toast.error(err?.message || "Could not update setting.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Platform" className="h-fit">
        <form onSubmit={save} noValidate className="space-y-5">
          <FormInput label="Platform name" required {...form.field("platformName")} />
          <FormInput label="Support email" type="email" required {...form.field("supportEmail")} />
          <FormSelect label="Default questions per interview" options={questionCounts.map((n) => ({ value: n, label: `${n} questions` }))} {...form.field("defaultCount")} />
          <div className="flex justify-end"><PrimaryButton type="submit" loading={form.submitting}>Save settings</PrimaryButton></div>
        </form>
      </Card>
      <Card title="Platform controls" className="h-fit">
        <ToggleList items={platformToggles} values={toggles} onChange={handleToggle} />
      </Card>
      <PasswordCard />
      <div className="h-fit"><ThemeCard /></div>
    </div>
  );
}

export default function AdminSettings() {
  const query = useServiceQuery(["admin", "settings"], adminService.getSettings);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Settings" description="Platform-wide settings. Only admins can open this page." />
      <AsyncView query={query}>
        {(settings) => <AdminSettingsForm initial={settings} />}
      </AsyncView>
    </>
  );
}
