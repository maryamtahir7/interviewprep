"use client";

import { MessagesSquare, Play } from "lucide-react";
import { AsyncView, Card, EmptyState, PageHeader, PrimaryButton, StatusBadge } from "@/components/common";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { interviewService } from "@/services/interviewService";
import { formatDate } from "@/utils/format";

export default function InterviewLobby() {
  const query = useServiceQuery(["user", "history"], interviewService.getHistory);
  return (
    <>
      <PageHeader eyebrow="Practice" title="Mock Interview" description="Continue an interview you've started, or set up a new one."
        actions={<PrimaryButton to="/dashboard/prepare">New interview</PrimaryButton>} />
      <AsyncView query={query} loading="table">
        {(interviews) => {
          const open = interviews.filter((item) => item.status === "In progress");
          if (open.length === 0) {
            return <EmptyState icon={MessagesSquare} title="No interview in progress" description="Set up a new mock interview to begin practising."
              action={<PrimaryButton to="/dashboard/prepare">Prepare for Interview</PrimaryButton>} />;
          }
          return (
            <Card title="In progress" bodyClassName="p-0">
              <ul className="divide-y">
                {open.map((item) => (
                  <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{item.jobRole} · {item.type}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        Started {formatDate(item.date)} · {item.questions} questions <StatusBadge status={item.difficulty} />
                      </p>
                    </div>
                    <PrimaryButton size="sm" to={`/dashboard/interview/${item.id}`}><Play /> Continue</PrimaryButton>
                  </li>
                ))}
              </ul>
            </Card>
          );
        }}
      </AsyncView>
    </>
  );
}
