"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, Card, EmptyState, LoadingState, PageHeader, PrimaryButton, ScoreText, SecondaryButton } from "@/components/common";
import { FormInput, FormTextarea } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { workerService } from "@/services/workerService";
import { minLength, numberBetween, required } from "@/utils/validation";
import { cn } from "@/lib/utils";

function EvaluationsContent() {
  const searchParams = useSearchParams();
  const session = searchParams.get("session");
  const query = useServiceQuery(["worker", "evaluations"], workerService.getEvaluations);
  const [selectedId, setSelectedId] = useState(null);

  return (
    <AsyncView query={query} loading="table">
      {(items) => {
        if (items.length === 0) {
          return <EmptyState icon={CheckCircle2} title="You're all caught up" description="There are no answers waiting for your review."
            action={<SecondaryButton to="/worker/history">See review history</SecondaryButton>} />;
        }
        const current = items.find((i) => i.id === selectedId) ?? items.find((i) => i.sessionId === session) ?? items[0];
        return (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
            <Card title="Waiting for review" description={`${items.length} answers`} bodyClassName="p-2" className="h-fit">
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => setSelectedId(item.id)} aria-current={item.id === current.id ? "true" : undefined}
                      className={cn("w-full cursor-pointer rounded-xl px-3 py-2.5 text-left transition-colors", item.id === current.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
                      <span className="block truncate text-sm font-semibold">{item.user}</span>
                      <span className={cn("block truncate text-xs", item.id === current.id ? "text-primary-foreground/75" : "text-muted-foreground")}>{item.jobRole}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
            <ReviewPanel key={current.id} item={current} onDone={async () => { setSelectedId(null); await query.refetch(); }} />
          </div>
        );
      }}
    </AsyncView>
  );
}

export default function EvaluationsPage() {
  return (
    <>
      <PageHeader eyebrow="Reviews" title="Answer Evaluations" description="Read the answer, check the AI evaluation, then add your own feedback and score." />
      <Suspense fallback={<LoadingState variant="table" />}>
        <EvaluationsContent />
      </Suspense>
    </>
  );
}

function ReviewPanel({ item, onDone }) {
  const form = useForm(
    { feedback: "", score: "" },
    { feedback: [required("Feedback"), minLength("Feedback", 10)], score: [numberBetween("Score", 0, 100)] },
  );
  const submit = form.handleSubmit(async (values) => {
    try {
      await workerService.submitReview(item, values);
      toast.success(`Review submitted for ${item.user}.`);
      await onDone();
    } catch (err) {
      toast.error(err?.message || "Your review could not be submitted.");
    }
  });

  return (
    <div className="space-y-6">
      <Card title="Interview question" description={`${item.user} · ${item.jobRole} · ${item.sessionId}`}>
        <p className="font-display text-xl font-semibold leading-snug text-foreground">{item.question}</p>
        <h3 className="mt-5 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">User answer</h3>
        <p className="mt-2 rounded-xl bg-muted p-4 text-sm leading-relaxed text-foreground">{item.answer}</p>
      </Card>
      <Card title="AI-generated evaluation">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          <ScoreText score={item.aiEvaluation.score} className="font-display text-4xl" />
          <p className="text-sm leading-relaxed text-foreground">{item.aiEvaluation.summary}</p>
        </div>
      </Card>
      <Card title="Your review">
        <form onSubmit={submit} noValidate className="space-y-5">
          <FormTextarea label="Worker feedback" rows={5} required placeholder="What did the candidate do well, and what should they change?" {...form.field("feedback")} />
          <FormInput label="Score (0–100)" type="number" min={0} max={100} inputMode="numeric" required className="max-w-40" {...form.field("score")} />
          <div className="flex justify-end border-t pt-5"><PrimaryButton type="submit" loading={form.submitting}>Submit Review</PrimaryButton></div>
        </form>
      </Card>
    </div>
  );
}
