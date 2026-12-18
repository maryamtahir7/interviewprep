"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lightbulb, RefreshCw, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, Card, PageHeader, PrimaryButton, ScoreBar, ScoreText, SecondaryButton, StatusBadge } from "@/components/common";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { interviewService } from "@/services/interviewService";
import { formatDate } from "@/utils/format";

function ScoreRing({ score }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative size-40 shrink-0" role="img" aria-label={`Overall score ${score} out of 100`}>
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" strokeWidth="11" className="stroke-deep-sage" />
        <circle cx="64" cy="64" r={radius} fill="none" strokeWidth="11" strokeLinecap="round" className="stroke-coral"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl font-semibold text-cream">{score}</span>
        <span className="text-xs text-cream/70">out of 100</span>
      </div>
    </div>
  );
}

function FeedbackList({ title, icon: Icon, items, iconClass }) {
  return (
    <Card title={title}>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-relaxed text-foreground">
            <Icon className={`mt-0.5 size-4 ${iconClass}`} aria-hidden="true" />{item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function ResultsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [retaking, setRetaking] = useState(false);
  const [retryingId, setRetryingId] = useState(null);
  const query = useServiceQuery(["results", id], () => interviewService.getResults(id));

  const retake = async (interview) => {
    setRetaking(true);
    try {
      const next = await interviewService.createInterview({
        type: interview.type,
        field: "Computer Science",
        jobRole: interview.jobRole,
        experienceLevel: interview.experienceLevel || "Beginner",
        difficulty: interview.difficulty,
        count: interview.questions,
      });
      router.push(`/dashboard/interview/${next.id}`);
    } catch (err) {
      toast.error(err?.message || "We couldn't start a new interview.");
      setRetaking(false);
    }
  };

  const retryEval = async (answerId) => {
    setRetryingId(answerId || "all");
    try {
      await interviewService.retryEvaluation(id, answerId);
      await query.refetch();
      toast.success("AI evaluation completed.");
    } catch (err) {
      toast.error(err?.message || "Evaluation retry failed. Your answer is preserved.");
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <AsyncView query={query} errorTitle="Results not found" errorAction={<PrimaryButton size="sm" to="/dashboard/history">Go to history</PrimaryButton>}>
      {(result) => (
        <>
          <PageHeader
            eyebrow="Results"
            title="Interview Results"
            description={`${result.interview.jobRole} · ${result.interview.type} · ${result.interview.difficulty} · ${formatDate(result.interview.date)}`}
            actions={
              <>
                <SecondaryButton to="/dashboard">Back to Dashboard</SecondaryButton>
                <PrimaryButton loading={retaking} onClick={() => retake(result.interview)}><RotateCcw /> Retake Interview</PrimaryButton>
              </>
            }
          />
          <div className="space-y-6">
            {result.hasFailedEvaluations && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground">
                <p>One or more answers could not be evaluated by AI yet. Your submitted text is safely preserved.</p>
                <PrimaryButton size="sm" loading={retryingId === "all"} onClick={() => retryEval(undefined)}>
                  <RefreshCw /> Retry failed evaluations
                </PrimaryButton>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <section className="flex flex-col items-center justify-center gap-5 rounded-2xl bg-forest p-8 text-center text-cream">
                <ScoreRing score={result.overall} />
                <div>
                  <h2 className="text-2xl font-semibold">Overall score</h2>
                  <p className="mt-1 text-sm text-cream/75">{result.overall >= 80 ? "Strong performance — keep it up." : result.overall >= 65 ? "Solid base with clear room to grow." : "A good start. Focus on the suggestions below."}</p>
                  <p className="mt-2 text-xs text-cream/60">AI practice rubric score — not a prediction of hiring outcomes.</p>
                </div>
              </section>
              <Card title="Score breakdown" description="Weighted performance across the five evaluation criteria">
                <ul className="space-y-4">
                  {result.criteria.map((criterion) => (
                    <li key={criterion.key}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">{criterion.label}</span>
                        <ScoreText score={criterion.score} suffix="/100" />
                      </div>
                      <ScoreBar score={criterion.score} />
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <FeedbackList title="Strengths" icon={CheckCircle2} items={result.strengths} iconClass="text-deep-sage dark:text-sage" />
              <FeedbackList title="Weaknesses" icon={AlertCircle} items={result.weaknesses} iconClass="text-coral" />
            </div>
            <FeedbackList title="Improvement suggestions" icon={Lightbulb} items={result.suggestions} iconClass="text-terracotta" />

            <Card title="Individual question scores">
              <ol className="divide-y">
                {result.questions.map((question, index) => (
                  <li key={question.id} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                      <p className="text-sm font-medium text-foreground">{index + 1}. {question.text}</p>
                      <div className="flex items-center gap-2">
                        {question.evaluationStatus === "FAILED" ? (
                          <StatusBadge status="Evaluation failed" tone="negative" />
                        ) : (
                          <ScoreText score={question.score} suffix="/100" />
                        )}
                      </div>
                    </div>
                    <ScoreBar score={question.score} />
                    <p className="text-sm text-muted-foreground">{question.answer ? `Your answer: ${question.answer}` : "No answer recorded for this question."}</p>
                    {question.evaluationStatus === "FAILED" && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
                        <span>{question.evaluationError || "AI evaluation failed."}</span>
                        <SecondaryButton size="sm" loading={retryingId === question.answerId} onClick={() => retryEval(question.answerId)}>
                          <RefreshCw /> Retry
                        </SecondaryButton>
                      </div>
                    )}
                    {question.workerReviews?.length > 0 && (
                      <div className="rounded-xl border border-sage/50 bg-secondary p-3 text-xs">
                        {question.workerReviews.map((wr) => (
                          <div key={wr.id}>
                            <p className="font-semibold text-foreground">Reviewer feedback ({wr.reviewer}) · {wr.score}/100</p>
                            <p className="mt-1 text-muted-foreground">{wr.feedback}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </Card>

            {result.improvedAnswer?.improved && (
              <Card title="Example improved answer" description={result.improvedAnswer.question}>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-muted p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Original answer</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">{result.improvedAnswer.original}</p>
                  </div>
                  <div className="rounded-xl border border-sage bg-secondary p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-foreground">Improved answer</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">{result.improvedAnswer.improved}</p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </>
      )}
    </AsyncView>
  );
}
