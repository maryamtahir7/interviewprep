"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock3, Flag } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, ConfirmationDialog, PrimaryButton, SecondaryButton, StatusBadge } from "@/components/common";
import { FormTextarea } from "@/components/forms";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { interviewService } from "@/services/interviewService";
import { countWords, formatTimer } from "@/utils/format";
import { cn } from "@/lib/utils";

export default function InterviewPage() {
  const { id } = useParams();
  const query = useServiceQuery(["interview", id], () => interviewService.getInterview(id));
  return (
    <AsyncView
      query={query}
      loading="block"
      errorTitle="Interview not found"
      errorAction={<PrimaryButton size="sm" to="/dashboard/prepare">Set up a new interview</PrimaryButton>}
    >
      {(interview) => <InterviewRoom key={interview.id} interview={interview} />}
    </AsyncView>
  );
}

function InterviewRoom({ interview }) {
  const router = useRouter();
  const total = interview.questions.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(interview.answers ?? {});
  const [saved, setSaved] = useState(() =>
    Object.fromEntries(Object.entries(interview.answers ?? {}).filter(([, val]) => Boolean(val)).map(([key]) => [key, true])),
  );
  const [saving, setSaving] = useState(false);
  const [timerOn, setTimerOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    if (interview.status === "COMPLETED") {
      router.replace(`/dashboard/results/${interview.id}`);
    }
  }, [interview.status, interview.id, router]);

  useEffect(() => {
    if (!timerOn) return undefined;
    const handle = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(handle);
  }, [timerOn]);

  const question = interview.questions[index];
  const answer = answers[index] ?? "";
  const answeredCount = Object.values(answers).filter((text) => text && text.trim()).length;
  const isLast = index === total - 1;

  const submitAnswer = async () => {
    if (saving) return;
    if (answer.trim().length < 5) {
      return toast.error("Please write at least 5 characters before submitting.");
    }
    setSaving(true);
    try {
      await interviewService.submitAnswer(interview.id, index, answer);
      setSaved((current) => ({ ...current, [index]: true }));
      toast.success(`Answer ${index + 1} saved.`);
      if (!isLast) setIndex(index + 1);
    } catch (err) {
      toast.error(err?.message || "Your answer could not be submitted.");
    } finally {
      setSaving(false);
    }
  };

  const finish = async () => {
    if (finishing) return;
    setFinishing(true);
    try {
      // Save any typed but unsubmitted answers first
      for (const [key, text] of Object.entries(answers)) {
        if (text && text.trim().length >= 5 && !saved[key]) {
          await interviewService.submitAnswer(interview.id, Number(key), text);
        }
      }
      await interviewService.finishInterview(interview.id);
      toast.success("Interview completed and evaluated!");
      router.push(`/dashboard/results/${interview.id}`);
    } catch (err) {
      toast.error(err?.message || "We couldn't finish the interview. Your saved answers are safe — please try again.");
      setFinishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={interview.config.type} tone="neutral" />
          <StatusBadge status={interview.config.difficulty} />
          <span className="text-sm text-muted-foreground">{interview.config.jobRole}</span>
        </div>
        <button
          type="button"
          onClick={() => setTimerOn((on) => !on)}
          aria-pressed={timerOn}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-sm font-semibold tabular-nums text-foreground hover:bg-secondary"
        >
          <Clock3 className="size-4" aria-hidden="true" />
          {timerOn ? formatTimer(seconds) : "Timer off"}
          <span className="sr-only">{timerOn ? "Turn timer off" : "Turn timer on"}</span>
        </button>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-sm">
          <p className="font-semibold text-foreground">Question {index + 1} of {total}</p>
          <p className="text-muted-foreground">{answeredCount} answered</p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label="Interview progress">
          <div className="h-full rounded-full bg-forest transition-all duration-300 dark:bg-sage" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
        <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Questions">
          {interview.questions.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to question ${i + 1}`}
                aria-current={i === index ? "step" : undefined}
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                  i === index ? "bg-primary text-primary-foreground" : saved[i] ? "bg-sage/40 text-foreground" : "bg-muted text-muted-foreground hover:bg-secondary",
                )}
              >
                {saved[i] && i !== index ? <Check className="size-3.5" /> : i + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <section className="mt-6 rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-coral">Question {index + 1}</p>
          <StatusBadge status={question.difficulty || interview.config.difficulty} />
        </div>
        <h1 className="mt-3 text-2xl font-semibold leading-snug text-foreground sm:text-3xl">{question.text}</h1>
        <FormTextarea
          className="mt-6"
          label="Your answer"
          rows={9}
          placeholder="Type your answer as if you were speaking to the interviewer…"
          value={answer}
          onChange={(event) => {
            setAnswers((current) => ({ ...current, [index]: event.target.value }));
            setSaved((current) => ({ ...current, [index]: false }));
          }}
        />
        <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
          <span>{countWords(answer)} words</span>
          <span>{saved[index] ? "Saved" : answer.trim() ? "Not saved yet" : "Aim for 80–150 words"}</span>
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <SecondaryButton disabled={index === 0} onClick={() => setIndex(index - 1)}><ArrowLeft /> Previous</SecondaryButton>
          <SecondaryButton disabled={isLast} onClick={() => setIndex(index + 1)}>Next <ArrowRight /></SecondaryButton>
        </div>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton loading={saving} disabled={saving} onClick={submitAnswer}>Submit Answer</PrimaryButton>
          <PrimaryButton variant="highlight" onClick={() => setConfirmOpen(true)}><Flag /> Finish Interview</PrimaryButton>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={finish}
        loading={finishing}
        title="Finish and evaluate this interview?"
        description={`You've answered ${answeredCount} of ${total} questions. Gemini AI will evaluate your saved answers.`}
        confirmLabel="Finish and see results"
      />
    </div>
  );
}
