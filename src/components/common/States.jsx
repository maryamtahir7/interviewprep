import { AlertTriangle, Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SecondaryButton } from "./Buttons";
import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center", className)}>
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-sans text-base font-semibold tracking-normal text-foreground">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Skeleton placeholder. variant: "page" | "cards" | "table" | "block" */
export function LoadingState({ variant = "page", rows = 6, label = "Loading" }) {
  const cards = (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-32 rounded-2xl" />
      ))}
    </div>
  );
  const table = (
    <div className="space-y-3 rounded-2xl border bg-card p-5">
      <Skeleton className="h-9 w-full max-w-sm rounded-lg" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-11 rounded-lg" />
      ))}
    </div>
  );
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">{label}…</span>
      {variant === "page" && (
        <>
          <div className="space-y-3">
            <Skeleton className="h-8 w-64 rounded-lg" />
            <Skeleton className="h-4 w-96 max-w-full rounded-lg" />
          </div>
          {cards}
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </>
      )}
      {variant === "cards" && cards}
      {variant === "table" && table}
      {variant === "block" && <Skeleton className="h-72 rounded-2xl" />}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", description, error, onRetry, action, className }) {
  return (
    <div role="alert" className={cn("flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center", className)}>
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-sans text-base font-semibold tracking-normal text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description || error?.message || "Please try again in a moment."}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {onRetry && <SecondaryButton size="sm" onClick={onRetry}>Try again</SecondaryButton>}
        {action}
      </div>
    </div>
  );
}
