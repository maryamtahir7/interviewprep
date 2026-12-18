"use client";

import { useState } from "react";
import { Flag, MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, Card, EmptyState, PageHeader, SecondaryButton, StatusBadge } from "@/components/common";
import { EntityFormModal } from "@/components/dashboard/EntityFormModal";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { workerService } from "@/services/workerService";
import { formatDate } from "@/utils/format";

const suggestFields = [{ name: "suggestion", label: "Suggested wording or improvement", type: "textarea", required: true }];

export default function QuestionSets() {
  const query = useServiceQuery(["worker", "question-sets"], workerService.getQuestionSets);
  const [suggesting, setSuggesting] = useState(null);

  const toggleFlag = async (setId, question) => {
    try {
      await workerService.setQuestionFlag(setId, question.id, !question.flagged);
      await query.refetch();
      toast.success(question.flagged ? "Flag removed." : "Question flagged for admin review.");
    } catch (err) {
      toast.error(err?.message || "Could not update flag.");
    }
  };

  return (
    <>
      <PageHeader eyebrow="Reviews" title="Question Sets" description="Check AI-generated questions from your assigned sessions, flag poor ones and suggest improvements." />
      <AsyncView query={query} loading="table">
        {(sets) => sets.length === 0 ? (
          <EmptyState title="No assigned question sets" description="Questions from interview sessions assigned to you will appear here." />
        ) : (
          <div className="space-y-6">
            {sets.map((set) => (
              <Card key={set.id} title={set.title} description={`Assigned ${formatDate(set.assignedOn)} · ${set.questions.length} questions`}>
                <ol className="space-y-3">
                  {set.questions.map((q, i) => (
                    <li key={q.id} className={`rounded-xl border p-4 ${q.flagged ? "border-coral/50 bg-coral/10" : ""}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <p className="min-w-0 flex-1 text-sm font-medium text-foreground">{i + 1}. {q.text}</p>
                        <div className="flex gap-1.5"><StatusBadge status={q.difficulty} />{q.flagged && <StatusBadge status="Flagged" />}</div>
                      </div>
                      {q.suggestion && <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Your suggestion:</span> {q.suggestion}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <SecondaryButton size="sm" onClick={() => toggleFlag(set.id, q)} aria-pressed={q.flagged}><Flag /> {q.flagged ? "Remove flag" : "Flag question"}</SecondaryButton>
                        <SecondaryButton size="sm" onClick={() => setSuggesting({ setId: set.id, question: q })}><MessageSquarePlus /> {q.suggestion ? "Edit suggestion" : "Suggest improvement"}</SecondaryButton>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
        )}
      </AsyncView>
      {suggesting && (
        <EntityFormModal key={suggesting.question.id} open onClose={() => setSuggesting(null)} title="Suggest an improvement" description={suggesting.question.text}
          fields={suggestFields} initial={{ suggestion: suggesting.question.suggestion }} submitLabel="Send suggestion"
          onSubmit={async (values) => {
            try {
              await workerService.suggestImprovement(suggesting.setId, suggesting.question.id, values.suggestion);
              await query.refetch();
              setSuggesting(null);
              toast.success("Suggestion saved.");
            } catch (err) {
              toast.error(err?.message || "Could not save suggestion.");
            }
          }} />
      )}
    </>
  );
}
