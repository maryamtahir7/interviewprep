"use client";

import { useMemo, useState } from "react";
import { Ban, Check, Flag, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, Card, ConfirmationDialog, DataTable, FilterDropdown, IconButton, PageHeader, PrimaryButton, SearchBar, SecondaryButton, StatusBadge } from "@/components/common";
import { EntityFormModal } from "@/components/dashboard/EntityFormModal";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { difficulties, interviewTypes, jobRoleOptions } from "@/data/mockQuestions";

export default function QuestionBankPage() {
  const query = useServiceQuery(["admin", "questions"], adminService.getQuestions);
  const rolesQuery = useServiceQuery(["public", "jobs"], adminService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;

  const questionFields = [
    { name: "text", label: "Question", type: "textarea", required: true },
    { name: "category", label: "Category", type: "select", options: interviewTypes, required: true },
    { name: "jobRole", label: "Job role", type: "select", options: availableRoles, required: true },
    { name: "difficulty", label: "Difficulty", type: "select", options: difficulties, required: true },
  ];

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [dialog, setDialog] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const all = useMemo(() => query.data ?? [], [query.data]);
  const flagged = all.filter((q) => q.flagged || q.status === "PENDING");
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return all.filter((q) => (!term || q.text.toLowerCase().includes(term)) && (!category || q.category === category) && (!jobRole || q.jobRole === jobRole) && (!difficulty || q.difficulty === difficulty));
  }, [all, search, category, jobRole, difficulty]);

  const done = async (message) => {
    await query.refetch();
    setDialog(null);
    setDeleting(null);
    toast.success(message);
  };

  const columns = [
    { key: "text", header: "Question", className: "max-w-md", render: (q) => (
      <span className="flex items-start gap-2">{q.flagged && <Flag className="mt-0.5 size-4 shrink-0 text-coral" aria-label="Flagged" />}<span>{q.text}</span></span>
    ) },
    { key: "category", header: "Category" },
    { key: "jobRole", header: "Job role" },
    { key: "difficulty", header: "Difficulty", render: (q) => <StatusBadge status={q.difficulty} /> },
    { key: "source", header: "Source", render: (q) => <StatusBadge status={q.source} /> },
    { key: "status", header: "Status", render: (q) => <StatusBadge status={q.status} /> },
    {
      key: "actions", header: "Actions", align: "right",
      render: (q) => (
        <div className="flex justify-end gap-0.5">
          <IconButton label="Edit question" onClick={() => setDialog({ mode: "edit", question: q })}><Pencil /></IconButton>
          <IconButton label="Delete question" className="hover:text-destructive" onClick={() => setDeleting(q)}><Trash2 /></IconButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Admin" title="Question Bank" description="Curated and AI-generated questions used in mock interviews."
        actions={<PrimaryButton onClick={() => setDialog({ mode: "add" })}><Plus /> Add question</PrimaryButton>} />
      <AsyncView query={query} loading="table">
        {() => (
          <div className="space-y-6">
            <Card title="AI question review queue" description={flagged.length ? `${flagged.length} waiting for approval or action` : "Nothing waiting for review"}>
              {flagged.length === 0 ? (
                <p className="text-sm text-muted-foreground">All flagged and pending AI questions have been handled.</p>
              ) : (
                <ul className="space-y-3">
                  {flagged.slice(0, 10).map((q) => (
                    <li key={q.id} className={`rounded-xl border p-4 ${q.flagged ? "border-coral/40 bg-coral/10" : "bg-muted/40"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">{q.text}</p>
                        <StatusBadge status={q.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{q.jobRole} · {q.difficulty}{q.flagReason ? ` · Reason: ${q.flagReason}` : ""}</p>
                      {q.suggestion && <p className="mt-1 text-xs text-foreground"><span className="font-semibold">Reviewer suggestion:</span> {q.suggestion}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <SecondaryButton size="sm" onClick={async () => { await adminService.updateQuestion(q.id, { status: "APPROVED", flagged: false }); await done("Question approved."); }}><Check /> Approve</SecondaryButton>
                        <SecondaryButton size="sm" onClick={() => setDialog({ mode: "edit", question: q })}><Pencil /> Edit</SecondaryButton>
                        <SecondaryButton size="sm" onClick={async () => { await adminService.updateQuestion(q.id, { status: "REJECTED" }); await done("Question rejected."); }}><Ban /> Reject</SecondaryButton>
                        <SecondaryButton size="sm" onClick={() => setDeleting(q)}><Trash2 /> Remove</SecondaryButton>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <DataTable caption="Question bank" columns={columns} rows={rows} emptyTitle="No questions match"
              toolbar={
                <>
                  <SearchBar value={search} onChange={setSearch} placeholder="Search questions" label="Search questions" />
                  <FilterDropdown label="Categories" value={category} onChange={setCategory} options={interviewTypes} />
                  <FilterDropdown label="Job roles" value={jobRole} onChange={setJobRole} options={availableRoles} />
                  <FilterDropdown label="Difficulties" value={difficulty} onChange={setDifficulty} options={difficulties} />
                </>
              }
            />
          </div>
        )}
      </AsyncView>

      {dialog?.mode === "add" && (
        <EntityFormModal open onClose={() => setDialog(null)} title="Add question" fields={questionFields} initial={{ text: "", category: "", jobRole: "", difficulty: "" }} submitLabel="Add question"
          onSubmit={async (values) => {
            try {
              await adminService.addQuestion(values);
              await done("Question added.");
            } catch (err) {
              toast.error(err?.message || "Could not add question.");
            }
          }} />
      )}
      {dialog?.mode === "edit" && (
        <EntityFormModal key={dialog.question.id} open onClose={() => setDialog(null)} title="Edit question" fields={questionFields} initial={dialog.question} submitLabel="Save changes"
          onSubmit={async (values) => {
            try {
              await adminService.updateQuestion(dialog.question.id, { ...values, status: "APPROVED", flagged: false });
              await done("Question updated.");
            } catch (err) {
              toast.error(err?.message || "Could not update question.");
            }
          }} />
      )}
      <ConfirmationDialog open={Boolean(deleting)} onCancel={() => setDeleting(null)} destructive title="Delete this question?"
        description="It will be removed from the question bank." confirmLabel="Delete question"
        onConfirm={async () => {
          try {
            await adminService.deleteQuestion(deleting.id);
            await done("Question deleted.");
          } catch (err) {
            toast.error(err?.message || "Could not delete question.");
          }
        }} />
    </>
  );
}
