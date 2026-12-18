import { cn } from "@/lib/utils";

/** Plain surface used for forms and content blocks. */
export function Card({ title, description, action, children, className, bodyClassName }) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-soft", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold tracking-normal text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
