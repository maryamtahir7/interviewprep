"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { PageHero, PublicLayout } from "@/layouts/PublicLayout";
import { PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, FormTextarea } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { userService } from "@/services/userService";
import { contactInfo } from "@/data/siteContent";
import { email, minLength, required } from "@/utils/validation";

const empty = { name: "", email: "", subject: "", message: "" };
const rules = {
  name: [required("Name")],
  email: [required("Email"), email()],
  subject: [required("Subject")],
  message: [required("Message"), minLength("Message", 10)],
};

const details = [
  { icon: Mail, label: "Email", value: contactInfo.email },
  { icon: Phone, label: "Phone", value: contactInfo.phone },
  { icon: MapPin, label: "Address", value: contactInfo.address },
  { icon: Clock3, label: "Hours", value: contactInfo.hours },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const form = useForm(empty, rules);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await userService.sendContactMessage(values);
      setSent(true);
      form.reset(empty);
    } catch (err) {
      toast.error(err?.message || "Your message could not be sent. Please try again.");
    }
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" description="Questions, feedback or ideas for the project — send a message and we'll get back to you." />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          {sent ? (
            <div className="flex flex-col items-center py-10 text-center" role="status">
              <CheckCircle2 className="size-12 text-deep-sage" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-semibold text-foreground">Message received</h2>
              <p className="mt-2 max-w-sm text-muted-foreground">Thanks for getting in touch. Your inquiry has been saved for the team to review.</p>
              <SecondaryButton className="mt-6" onClick={() => setSent(false)}>Send another message</SecondaryButton>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <h2 className="text-2xl font-semibold text-foreground">Send a message</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormInput label="Name" autoComplete="name" required {...form.field("name")} />
                <FormInput label="Email" type="email" autoComplete="email" required {...form.field("email")} />
              </div>
              <FormInput label="Subject" required {...form.field("subject")} />
              <FormTextarea label="Message" rows={6} required {...form.field("message")} />
              <PrimaryButton type="submit" size="lg" loading={form.submitting}>Send message</PrimaryButton>
            </form>
          )}
        </section>
        <aside className="rounded-3xl bg-forest p-6 text-cream sm:p-8">
          <h2 className="text-2xl font-semibold">Contact information</h2>
          <p className="mt-2 text-sm text-cream/75">Academic project support details.</p>
          <ul className="mt-8 space-y-6">
            {details.map(({ icon: Icon, label, value }) => (
              <li key={label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-deep-sage"><Icon className="size-5 text-peach" aria-hidden="true" /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sage">{label}</p>
                  <p className="mt-0.5 break-words text-cream">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </PublicLayout>
  );
}
