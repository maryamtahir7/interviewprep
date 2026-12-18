"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Card, PrimaryButton } from "@/components/common";
import { PasswordInput } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { useTheme } from "@/context/ThemeContext";
import { userService } from "@/services/userService";
import { matches, required, strongPassword } from "@/utils/validation";
import { cn } from "@/lib/utils";

const emptyPassword = { current: "", next: "", confirm: "" };

export function PasswordCard() {
  const form = useForm(emptyPassword, {
    current: [required("Current password")],
    next: [required("New password"), strongPassword()],
    confirm: [required("Confirm password"), matches("next", "Passwords do not match.")],
  });
  const submit = form.handleSubmit(async (values) => {
    try {
      await userService.changePassword(values);
      form.reset(emptyPassword);
      toast.success("Password updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Unable to update password.");
    }
  });
  return (
    <Card title="Change password" description="Use at least 8 characters with a letter and a number.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <PasswordInput label="Current password" autoComplete="current-password" required {...form.field("current")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordInput label="New password" autoComplete="new-password" required {...form.field("next")} />
          <PasswordInput label="Confirm password" autoComplete="new-password" required {...form.field("confirm")} />
        </div>
        <div className="flex justify-end"><PrimaryButton type="submit" loading={form.submitting}>Update password</PrimaryButton></div>
      </form>
    </Card>
  );
}

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeCard() {
  const { theme, setTheme } = useTheme();
  return (
    <Card title="Theme" description="Choose how InterviewPrep AI looks on this device.">
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-3">
        {themes.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => setTheme(value)}
            className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-3 py-4 text-sm font-semibold transition-colors",
              theme === value ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:bg-secondary")}>
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </Card>
  );
}

/** items: [{ key, label, description }] */
export function ToggleList({ items, values, onChange }) {
  return (
    <ul className="divide-y">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 first:pt-0 last:pb-0">
          <div>
            <p id={`toggle-${item.key}`} className="text-sm font-semibold text-foreground">{item.label}</p>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </div>
          <Switch checked={Boolean(values[item.key])} onCheckedChange={(checked) => onChange(item.key, checked)} aria-labelledby={`toggle-${item.key}`} />
        </li>
      ))}
    </ul>
  );
}
