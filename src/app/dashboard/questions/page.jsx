"use client";

import { useState } from "react";
import { BookmarkPlus, Copy, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, EmptyState, ErrorState, IconButton, LoadingState, PageHeader, PrimaryButton, SecondaryButton, StatusBadge } from "@/components/common";
import { FormSelect } from "@/components/forms";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { questionService } from "@/services/questionService";
import { userService } from "@/services/userService";
import { difficulties, jobRoleOptions, questionCounts, topics } from "@/data/mockQuestions";

async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message);
  } catch {
    toast.error("Copying isn't available in this browser.");
  }
}

export default function QuestionsPage() {
  const [generated, setGenerated] = useState(null);
  const [genError, setGenError] = useState("");
  const [savingList, setSavingList] = useState(false);
  const saved = useServiceQuery(["user", "saved-questions"], questionService.getSavedQuestions);
  const rolesQuery = useServiceQuery(["public", "jobs"], userService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;
  const form = useForm({ topic: topics[0], difficulty: "Medium", jobRole: availableRoles[0] || jobRoleOptions[0], count: 5 });

  const generate = form.handleSubmit(async (values) => {
    setGenError("");
    try {
      setGenerated(await questionService.generateQuestions(values));
    } catch (err) {
      setGenError(err?.message || "Please try again in a moment.");
    }
  });

  const save = async () => {
    if (!generated?.length) return;
    setSavingList(true);
    try {
      await questionService.saveQuestions(generated);
      await saved.refetch();
      toast.success("Questions saved to your account.");
    } catch (err) {
      toast.error(err?.message || "Could not save questions.");
    } finally {
      setSavingList(false);
    }
  };

  const remove = async (id) => {
    try {
      await questionService.removeSavedQuestion(id);
      await saved.refetch();
      toast.success("Saved question removed.");
    } catch (err) {
      toast.error(err?.message || "Could not remove saved question.");
    }
  };

  const numbered = (list) => list.map((q, i) => `${i + 1}. ${q.text}`).join("\n");

  return (
    <>
      <PageHeader eyebrow="Practice" title="Generate Questions" description="Build a question list to study from using Gemini AI, without starting a full interview." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card title="Question settings" className="h-fit">
          <form onSubmit={generate} className="space-y-5">
            <FormSelect label="Topic" options={topics} {...form.field("topic")} />
            <FormSelect label="Difficulty" options={difficulties} {...form.field("difficulty")} />
            <FormSelect label="Job role" options={availableRoles} {...form.field("jobRole")} />
            <FormSelect label="Number of questions" options={questionCounts.map((n) => ({ value: n, label: `${n} questions` }))} {...form.field("count")} />
            <PrimaryButton type="submit" loading={form.submitting} className="w-full"><Sparkles /> Generate questions</PrimaryButton>
          </form>
        </Card>

        <div className="space-y-6">
          <Card
            title="Generated questions"
            description={generated ? `${generated.length} questions · ${generated[0]?.topic} · ${generated[0]?.difficulty}` : "Your questions will appear here."}
            action={generated && (
              <div className="flex flex-wrap items-center gap-2">
                <SecondaryButton size="sm" onClick={() => copyText(numbered(generated), "All questions copied.")}><Copy /> Copy all</SecondaryButton>
                <PrimaryButton size="sm" loading={savingList} onClick={save}><BookmarkPlus /> Save</PrimaryButton>
              </div>
            )}
          >
            {form.submitting ? (
              <LoadingState variant="block" label="Generating questions" />
            ) : genError ? (
              <ErrorState title="We couldn't generate questions" description={genError} onRetry={() => generate()} className="border-0 bg-transparent py-6" />
            ) : generated ? (
              <ol className="space-y-3">
                {generated.map((question, index) => (
                  <li key={question.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-xl border p-4">
                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">{index + 1}</span>
                    <p className="text-sm leading-relaxed text-foreground">{question.text}</p>
                    <IconButton label={`Copy question ${index + 1}`} onClick={() => copyText(question.text, "Question copied.")}><Copy /></IconButton>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState icon={Sparkles} title="No questions yet" description="Choose your settings and select Generate questions." className="border-0 bg-transparent py-8" />
            )}
          </Card>

          <Card title="Saved questions" description="Stored in your account so you can review them anytime.">
            {saved.isLoading ? (
              <LoadingState variant="block" label="Loading saved questions" />
            ) : saved.data?.length ? (
              <ul className="space-y-2">
                {saved.data.map((question) => (
                  <li key={question.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted/60 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm text-foreground">{question.text}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <StatusBadge status={question.difficulty} />
                        <StatusBadge status={question.topic} tone="neutral" />
                        {question.jobRole && <StatusBadge status={question.jobRole} tone="neutral" />}
                      </div>
                    </div>
                    <IconButton label="Remove saved question" onClick={() => remove(question.id)}><Trash2 /></IconButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing saved yet. Generate a list and select Save.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
