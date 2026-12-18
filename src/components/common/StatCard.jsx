import { cn } from "@/lib/utils";

const tones = {
  forest: "bg-forest text-cream",
  sage: "bg-sage/30 text-forest dark:text-cream",
  peach: "bg-peach/60 text-forest",
  coral: "bg-coral/25 text-forest dark:text-cream",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "sage", className }) {
  return (
    <div className={cn("rounded-2xl border bg-card p-5 shadow-soft", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
