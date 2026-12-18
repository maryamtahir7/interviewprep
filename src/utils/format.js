export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

export function countWords(text = "") {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function formatTimer(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** "strong" | "fair" | "weak" — used to colour scores consistently. */
export function scoreTone(score) {
  if (score == null) return "none";
  if (score >= 80) return "strong";
  if (score >= 65) return "fair";
  return "weak";
}

export const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);
