"use client";

import { useMemo, useState } from "react";
import { AsyncView, DataTable, FilterDropdown, PageHeader, ScoreText, SearchBar } from "@/components/common";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { workerService } from "@/services/workerService";
import { interviewTypes } from "@/data/mockQuestions";
import { formatDate } from "@/utils/format";

const columns = [
  { key: "user", header: "User", render: (r) => <span className="font-medium">{r.user}</span> },
  { key: "jobRole", header: "Job role" },
  { key: "type", header: "Type" },
  { key: "reviewedOn", header: "Reviewed", render: (r) => <span className="whitespace-nowrap">{formatDate(r.reviewedOn)}</span> },
  { key: "aiScore", header: "AI score", render: (r) => <ScoreText score={r.aiScore} /> },
  { key: "finalScore", header: "Your score", render: (r) => <ScoreText score={r.finalScore} /> },
  { key: "diff", header: "Difference", align: "right", render: (r) => { const d = r.finalScore - r.aiScore; return <span className="tabular-nums text-muted-foreground">{d > 0 ? `+${d}` : d}</span>; } },
];

export default function ReviewHistory() {
  const query = useServiceQuery(["worker", "reviews"], workerService.getReviewHistory);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((r) => (!term || `${r.user} ${r.jobRole}`.toLowerCase().includes(term)) && (!type || r.type === type));
  }, [query.data, search, type]);

  return (
    <>
      <PageHeader eyebrow="Reviews" title="Review History" description="Reviews you've completed, with the AI score beside yours." />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable caption="Review history" columns={columns} rows={rows} emptyTitle="No completed reviews" emptyDescription="Completed evaluations will appear here."
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search by user or role" label="Search reviews" />
                <FilterDropdown label="Types" value={type} onChange={setType} options={interviewTypes} />
              </>
            }
          />
        )}
      </AsyncView>
    </>
  );
}
