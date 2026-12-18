import { cn } from "@/lib/utils";

const tones = {
  positive: "bg-sage/30 text-forest border-sage/50 dark:text-cream",
  progress: "bg-peach/50 text-forest border-terracotta/40 dark:bg-peach/20 dark:text-cream",
  attention: "bg-coral/25 text-forest border-coral/50 dark:text-cream",
  negative: "bg-destructive/10 text-destructive border-destructive/30",
  neutral: "bg-muted text-muted-foreground border-border",
};

const statusTone = {
  Active: "positive", Completed: "positive", Approved: "positive", APPROVED: "positive", Easy: "positive", Curated: "positive", Strong: "positive",
  "In progress": "progress", "In review": "progress", "Under review": "progress", Medium: "progress", AI: "progress",
  Pending: "attention", PENDING: "attention", Flagged: "attention", FLAGGED: "attention", Hard: "attention",
  Abandoned: "negative", Suspended: "negative", REJECTED: "negative", Inactive: "neutral",
};

export function StatusBadge({ status, tone, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tones[tone ?? statusTone[status] ?? "neutral"],
        className,
      )}
    >
      {status}
    </span>
  );
}

/** Demo-data marker shown wherever numbers or feedback are illustrative. */
export function DemoBadge({ children = "Demo data", className }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-terracotta/50 bg-peach/40 px-2.5 py-0.5 text-xs font-semibold text-forest dark:bg-peach/15 dark:text-cream", className)}>
      {children}
    </span>
  );
}
