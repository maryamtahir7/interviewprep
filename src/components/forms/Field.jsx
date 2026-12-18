"use client";

import { useId, useState } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

const controlClass =
  "w-full rounded-xl border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus:border-primary focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70";

/** Label + hint + error wrapper shared by every form control. */
function FieldShell({ id, label, hint, error, required, children, className }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-foreground">
          {label}
          {required && <span className="ml-0.5 text-coral" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

const describedBy = (id, error, hint) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);
const stateClass = (error) => (error ? "border-destructive" : "border-input");

export function FormInput({ label, hint, error, required, className, id: idProp, type = "text", ...props }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input
        id={id}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass, "h-11", stateClass(error))}
        {...props}
      />
    </FieldShell>
  );
}

export function PasswordInput({ label, hint, error, required, className, id: idProp, ...props }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(controlClass, "h-11 pr-11", stateClass(error))}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label?.toLowerCase() ?? "password"}` : `Show ${label?.toLowerCase() ?? "password"}`}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </FieldShell>
  );
}

/** options: ["A", "B"] or [{ value, label }] */
export function FormSelect({ label, hint, error, required, className, id: idProp, options, placeholder, ...props }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(controlClass, "h-11 cursor-pointer appearance-none pr-10", stateClass(error))}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => {
            const item = typeof option === "object" ? option : { value: option, label: option };
            return <option key={item.value} value={item.value}>{item.label}</option>;
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </div>
    </FieldShell>
  );
}

export function FormTextarea({ label, hint, error, required, className, id: idProp, rows = 4, ...props }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass, "py-3 leading-relaxed", stateClass(error))}
        {...props}
      />
    </FieldShell>
  );
}

/** Card-style radio group for short option lists (interview type, difficulty…). */
export function OptionGroup({ label, name, value, onChange, options, columns = "sm:grid-cols-4" }) {
  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium text-foreground">{label}</legend>
      <div className={cn("grid grid-cols-2 gap-2", columns)}>
        {options.map((option) => {
          const selected = String(value) === String(option);
          return (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
              )}
            >
              <input type="radio" name={name} value={option} checked={selected} onChange={() => onChange(option)} className="sr-only" />
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
