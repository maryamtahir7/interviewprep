"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Card, PageHeader, PrimaryButton } from "@/components/common";
import { FormSelect, OptionGroup } from "@/components/forms";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { interviewService } from "@/services/interviewService";
import { userService } from "@/services/userService";
import { difficulties, experienceLevels, fields, interviewTypes, jobRoleOptions, questionCounts } from "@/data/mockQuestions";
import { required } from "@/utils/validation";

export default function PreparePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [aiError, setAiError] = useState("");
  const rolesQuery = useServiceQuery(["public", "jobs"], userService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;

  const form = useForm(
    {
      type: "Technical",
      field: fields.includes(user.fieldOfStudy) ? user.fieldOfStudy : fields[0],
      jobRole: user.targetRole || availableRoles[0] || "",
      experienceLevel: user.experienceLevel || "Beginner",
      difficulty: "Medium",
      count: 5,
    },
    { jobRole: [required("Target job role")] },
  );
  const { values, setField } = form;

  const generate = form.handleSubmit(async (config) => {
    setAiError("");
    try {
      const interview = await interviewService.createInterview(config);
      toast.success("Your AI interview is ready. Good luck!");
      router.push(`/dashboard/interview/${interview.id}`);
    } catch (err) {
      const msg = err?.message || "We couldn't generate your interview. Please try again.";
      setAiError(msg);
      toast.error(msg);
    }
  });

  return (
    <>
      <PageHeader eyebrow="Practice" title="Prepare for Interview" description="Tell us about the interview you're preparing for and Gemini AI will build a matching question set." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Interview setup">
          <form onSubmit={generate} noValidate className="space-y-6">
            <OptionGroup label="Interview type" name="type" value={values.type} onChange={(value) => setField("type", value)} options={interviewTypes} />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormSelect label="Field" options={fields} {...form.field("field")} />
              <FormSelect label="Target job role" options={availableRoles} placeholder="Select a role" required {...form.field("jobRole")} />
            </div>
            <OptionGroup label="Experience level" name="experienceLevel" value={values.experienceLevel} onChange={(value) => setField("experienceLevel", value)} options={experienceLevels} columns="sm:grid-cols-3" />
            <OptionGroup label="Difficulty" name="difficulty" value={values.difficulty} onChange={(value) => setField("difficulty", value)} options={difficulties} columns="sm:grid-cols-3" />
            <OptionGroup label="Number of questions" name="count" value={values.count} onChange={(value) => setField("count", value)} options={questionCounts} />
            {aiError && (
              <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {aiError}
              </div>
            )}
            <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">You can pause and come back to an interview at any time.</p>
              <PrimaryButton type="submit" size="lg" variant="highlight" loading={form.submitting}><Sparkles /> Generate Interview</PrimaryButton>
            </div>
          </form>
        </Card>
        <div className="space-y-6">
          <Card title="Your interview">
            <dl className="space-y-3 text-sm">
              {[["Type", values.type], ["Field", values.field], ["Role", values.jobRole || "Not selected"], ["Level", values.experienceLevel], ["Difficulty", values.difficulty], ["Questions", values.count]].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">Estimated time: about {values.count * 3} minutes.</p>
          </Card>
          <div className="rounded-2xl bg-forest p-5 text-cream">
            <h2 className="font-sans text-base font-semibold tracking-normal">Tips before you start</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-cream/85">
              <li>Answer as if you were speaking to an interviewer.</li>
              <li>Use a real example from a project or course where you can.</li>
              <li>Aim for 80–150 words per answer.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
