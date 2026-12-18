// Small, dependency-free validation helpers shared by every form.
// A rule is (value, allValues) => error message, or "" when the value is fine.

export const required = (label) => (value) =>
  String(value ?? "").trim() ? "" : `${label} is required.`;

export const email = () => (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? "").trim()) ? "" : "Enter a valid email address.";

export const minLength = (label, length) => (value) =>
  String(value ?? "").trim().length >= length ? "" : `${label} must be at least ${length} characters.`;

export const strongPassword = () => (value) => {
  const text = String(value ?? "");
  if (text.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(text) || !/\d/.test(text)) return "Password must include a letter and a number.";
  return "";
};

export const matches = (otherField, message) => (value, values) =>
  value === values[otherField] ? "" : message;

export const numberBetween = (label, min, max) => (value) => {
  const number = Number(value);
  return String(value ?? "").trim() !== "" && Number.isFinite(number) && number >= min && number <= max
    ? ""
    : `${label} must be between ${min} and ${max}.`;
};

/** Runs every rule; returns { field: firstErrorMessage } for fields that fail. */
export function validate(values, rules) {
  const errors = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    for (const rule of fieldRules) {
      const message = rule(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}
