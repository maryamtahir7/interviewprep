"use client";

import { useMemo, useState } from "react";
import { AsyncView, DataTable, FilterDropdown, PageHeader, PrimaryButton, ScoreText, SearchBar, SecondaryButton, StatusBadge } from "@/components/common";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { interviewService } from "@/services/interviewService";
import { difficulties, interviewTypes } from "@/data/mockQuestions";
import { formatDate } from "@/utils/format";

const columns = [
  { key: "date", header: "Date", render: (row) => <span className="whitespace-nowrap">{formatDate(row.date)}</span> },
  { key: "jobRole", header: "Job role", render: (row) => <span className="font-medium">{row.jobRole}</span> },
  { key: "type", header: "Type" },
  { key: "difficulty", header: "Difficulty", render: (row) => <StatusBadge status={row.difficulty} /> },
  { key: "score", header: "Score", render: (row) => <ScoreText score={row.score} suffix="%" /> },
  { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  {
    key: "action", header: "Action", align: "right",
    render: (row) =>
      row.status === "Completed" ? <SecondaryButton size="sm" to={`/dashboard/results/${row.id}`}>View Results</SecondaryButton>
      : row.status === "In progress" ? <PrimaryButton size="sm" to={`/dashboard/interview/${row.id}`}>Continue</PrimaryButton>
      : <span className="text-sm text-muted-foreground">No results</span>,
  },
];

export default function HistoryPage() {
  const query = useServiceQuery(["user", "history"], interviewService.getHistory);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((row) =>
      (!term || `${row.jobRole} ${row.type} ${formatDate(row.date)}`.toLowerCase().includes(term)) &&
      (!type || row.type === type) && (!difficulty || row.difficulty === difficulty) && (!status || row.status === status));
  }, [query.data, search, type, difficulty, status]);

  return (
    <>
      <PageHeader eyebrow="Progress" title="Interview History" description="Every session you've started, with scores and results."
        actions={<PrimaryButton to="/dashboard/prepare">New interview</PrimaryButton>} />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable
            caption="Interview history" columns={columns} rows={rows} pageSize={6}
            emptyTitle="No interviews yet" emptyDescription="Start a mock interview or clear your search filters."
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search by role, type or date" label="Search interviews" />
                <FilterDropdown label="Types" value={type} onChange={setType} options={interviewTypes} />
                <FilterDropdown label="Difficulties" value={difficulty} onChange={setDifficulty} options={difficulties} />
                <FilterDropdown label="Statuses" value={status} onChange={setStatus} options={["Completed", "In progress", "Abandoned"]} />
              </>
            }
          />
        )}
      </AsyncView>
    </>
  );
}
