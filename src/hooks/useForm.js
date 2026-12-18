"use client";

import { useCallback, useState } from "react";
import { validate } from "@/utils/validation";

/** Minimal form state + validation used by every form in the app. */
export function useForm(initialValues, rules = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const setField = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: "" } : current));
  }, []);

  /** Props for FormInput / FormSelect / FormTextarea. */
  const field = (name) => ({
    name,
    value: values[name] ?? "",
    error: errors[name],
    onChange: (event) => setField(name, event.target.value),
  });

  const handleSubmit = (onValid) => async (event) => {
    event?.preventDefault();
    const nextErrors = validate(values, rules);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      await onValid(values);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = useCallback((next = initialValues) => {
    setValues(next);
    setErrors({});
  }, [initialValues]);

  return { values, errors, submitting, setField, setValues, field, handleSubmit, reset };
}
