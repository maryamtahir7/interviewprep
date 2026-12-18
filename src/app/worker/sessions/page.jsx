"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AsyncView, DataTable, FilterDropdown, PageHeader, SearchBar, SecondaryButton, StatusBadge } from "@/components/common";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { workerService } from "@/services/workerService";
import { formatDate } from "@/utils/format";

export default function AssignedSessions() {
  const query = useServiceQuery(["worker", "sessions"], workerService.getAssignedSessions);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((s) => (!term || `${s.user} ${s.jobRole} ${s.type}`.toLowerCase().includes(term)) && (!status || s.status === status));
  }, [query.data, search, status]);

  const setAssignmentStatus = async (s, nextStatus) => {
    try {
      await workerService.updateAssignmentStatus(s.id, nextStatus);
      await query.refetch();
      toast.success(`Assignment marked as ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      toast.error(err?.message || "Could not update assignment status.");
    }
  };

  const columns = [
    { key: "user", header: "User", render: (s) => <span className="font-medium">{s.user}</span> },
    { key: "jobRole", header: "Job role" },
    { key: "type", header: "Interview type" },
    { key: "assignedOn", header: "Assigned", render: (s) => <span className="whitespace-nowrap">{formatDate(s.assignedOn)}</span> },
    { key: "status", header: "Review status", render: (s) => <StatusBadge status={s.status} /> },
    {
      key: "action", header: "Action", align: "right",
      render: (s) => (
        <div className="flex justify-end gap-2">
          {s.status === "Pending" && (
            <SecondaryButton size="sm" onClick={() => setAssignmentStatus(s, "In review")}>Start review</SecondaryButton>
          )}
          {s.status === "Completed" ? (
            <SecondaryButton size="sm" to="/worker/history">View review</SecondaryButton>
          ) : s.sessionId ? (
            <SecondaryButton size="sm" to={`/worker/evaluations?session=${encodeURIComponent(s.sessionId)}`}>Open session</SecondaryButton>
          ) : (
            <SecondaryButton size="sm" onClick={() => setAssignmentStatus(s, "Completed")}>Mark complete</SecondaryButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Reviews" title="Assigned Sessions" description="Only sessions assigned to you appear here." />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable caption="Assigned sessions" columns={columns} rows={rows} emptyTitle="No assigned sessions" emptyDescription="When an administrator assigns a session to you, it will appear here."
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search by user or role" label="Search sessions" />
                <FilterDropdown label="Statuses" value={status} onChange={setStatus} options={["Pending", "In review", "Completed"]} />
              </>
            }
          />
        )}
      </AsyncView>
    </>
  );
}
