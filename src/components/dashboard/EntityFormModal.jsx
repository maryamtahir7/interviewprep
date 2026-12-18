"use client";

import { Modal, PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { email, required } from "@/utils/validation";

/**
 * Add / edit dialog driven by a field list.
 * fields: [{ name, label, type?: "text" | "email" | "select" | "textarea", options?, required? }]
 * Give it a `key` that changes per record so the form starts fresh each time.
 */
export function EntityFormModal({ open, onClose, title, description, fields, initial, submitLabel = "Save", onSubmit }) {
  const rules = Object.fromEntries(
    fields.map((f) => [f.name, [...(f.required ? [required(f.label)] : []), ...(f.type === "email" ? [email()] : [])]]),
  );
  const form = useForm(initial, rules);
  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      <form onSubmit={submit} noValidate className="space-y-5">
        {fields.map((f) => {
          const props = { label: f.label, required: f.required, ...form.field(f.name) };
          if (f.type === "select") return <FormSelect key={f.name} {...props} options={f.options} placeholder={f.placeholder ?? "Select…"} />;
          if (f.type === "textarea") return <FormTextarea key={f.name} {...props} rows={4} />;
          return <FormInput key={f.name} {...props} type={f.type ?? "text"} />;
        })}
        <div className="flex justify-end gap-2 border-t pt-5">
          <SecondaryButton size="sm" onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton type="submit" size="sm" loading={form.submitting}>{submitLabel}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
