import { CheckCircle2, Clock3, TrendingUp } from "lucide-react";

/** Static illustration of the practice room, built from the same tokens as the app. */
export function InterviewPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg" aria-hidden="true">
      <div className="absolute -left-6 -top-6 size-40 rounded-full bg-peach/70 blur-2xl" />
      <div className="absolute -bottom-8 -right-4 size-44 rounded-full bg-sage/50 blur-2xl" />

      <div className="relative rounded-3xl border bg-card p-5 shadow-lift sm:p-6">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span className="rounded-full bg-secondary px-2.5 py-1 text-foreground">Technical · Medium</span>
          <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /> 02:14</span>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>Question 3 of 10</span><span>30%</span>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-muted"><div className="h-full w-[30%] rounded-full bg-forest" /></div>
        <p className="mt-5 font-display text-xl font-semibold leading-snug text-foreground">
          How does the virtual DOM work, and why does React use it?
        </p>
        <div className="mt-4 rounded-2xl border bg-muted/50 p-4 text-sm leading-relaxed text-muted-foreground">
          The virtual DOM is an in-memory description of the UI. When state changes, React compares the new tree with the previous one and…
          <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-coral" />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">38 words</span>
          <span className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream">Submit answer</span>
        </div>
      </div>

      <div className="absolute -right-3 -top-5 hidden w-44 rounded-2xl border bg-card p-4 shadow-lift sm:block">
        <p className="text-xs font-medium text-muted-foreground">Overall score</p>
        <p className="mt-1 font-display text-3xl font-semibold text-foreground">86<span className="text-base text-muted-foreground">/100</span></p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-deep-sage"><TrendingUp className="size-3.5" /> +9 since last week</p>
      </div>

      <div className="absolute -bottom-6 -left-4 hidden w-56 rounded-2xl border bg-forest p-4 text-cream shadow-lift sm:block">
        <p className="text-xs font-semibold text-peach">Feedback</p>
        <ul className="mt-2 space-y-1.5 text-xs text-cream/90">
          <li className="flex gap-2"><CheckCircle2 className="size-3.5 shrink-0 text-sage" /> Clear structure</li>
          <li className="flex gap-2"><CheckCircle2 className="size-3.5 shrink-0 text-sage" /> Good vocabulary</li>
          <li className="flex gap-2"><CheckCircle2 className="size-3.5 shrink-0 text-coral" /> Add a trade-off</li>
        </ul>
      </div>
    </div>
  );
}
