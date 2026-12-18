"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AsyncView, DataTable, FilterDropdown, Modal, PageHeader, PrimaryButton, ScoreText, SearchBar, SecondaryButton, StatusBadge } from "@/components/common";
import { FormSelect } from "@/components/forms";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { interviewTypes } from "@/data/mockQuestions";
import { formatDate } from "@/utils/format";

export default function SessionsPage() {
  const query = useServiceQuery(["admin", "sessions"], adminService.getSessions);
  const workersQuery = useServiceQuery(["admin", "workers"], adminService.getWorkers);
  const activeWorkers = (workersQuery.data ?? []).filter((w) => w.status === "Active");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [viewing, setViewing] = useState(null);
  const [assigning, setAssigning] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [assignBusy, setAssignBusy] = useState(false);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((s) => (!term || `${s.user} ${s.jobRole}`.toLowerCase().includes(term)) && (!type || s.type === type) && (!status || s.status === status));
  }, [query.data, search, type, status]);

  const handleAssign = async (event) => {
    event.preventDefault();
    if (!selectedWorkerId || !assigning) return;
    setAssignBusy(true);
    try {
      await adminService.assignWorker(selectedWorkerId, { sessionId: assigning.id });
      await query.refetch();
      toast.success("Session assigned to reviewer.");
      setAssigning(null);
      setSelectedWorkerId("");
    } catch (err) {
      toast.error(err?.message || "Could not assign session.");
    } finally {
      setAssignBusy(false);
    }
  };

  const columns = [
    { key: "user", header: "User", render: (s) => <span className="font-medium">{s.user}</span> },
    { key: "type", header: "Type" },
    { key: "jobRole", header: "Job role" },
    { key: "date", header: "Date", render: (s) => <span className="whitespace-nowrap">{formatDate(s.date)}</span> },
    { key: "score", header: "Score", render: (s) => <ScoreText score={s.score} suffix="%" /> },
    { key: "status", header: "Status", render: (s) => <StatusBadge status={s.status} /> },
    {
      key: "action", header: "Action", align: "right",
      render: (s) => (
        <div className="flex justify-end gap-2">
          <SecondaryButton size="sm" onClick={() => setViewing(s)}>View</SecondaryButton>
          <PrimaryButton size="sm" onClick={() => { setAssigning(s); setSelectedWorkerId(activeWorkers[0]?.id || ""); }}>Assign</PrimaryButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Admin" title="Interview Sessions" description="Every mock interview taken on the platform. Inspect results or assign sessions to reviewers." />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable caption="Interview sessions" columns={columns} rows={rows} emptyTitle="No sessions match"
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search by user or role" label="Search sessions" />
                <FilterDropdown label="Types" value={type} onChange={setType} options={interviewTypes} />
                <FilterDropdown label="Statuses" value={status} onChange={setStatus} options={["Completed", "In progress", "Under review", "Abandoned"]} />
              </>
            }
          />
        )}
      </AsyncView>

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title="Session details" description={viewing ? `${viewing.id} · ${viewing.user}` : ""} size="lg"
        footer={<SecondaryButton size="sm" onClick={() => setViewing(null)}>Close</SecondaryButton>}>
        {viewing && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {[["Job role", viewing.jobRole], ["Interview type", viewing.type], ["Date", formatDate(viewing.date)], ["Questions", viewing.questions], ["Score", viewing.score == null ? "Not scored" : `${viewing.score}%`], ["Status", <StatusBadge key="s" status={viewing.status} />], ["Reviewer", viewing.reviewer]].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            {viewing.answersSummary?.length > 0 && (
              <div className="space-y-2 border-t pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted questions &amp; answers</p>
                <ol className="space-y-2">
                  {viewing.answersSummary.map((item, i) => (
                    <li key={item.id} className="rounded-xl bg-muted/60 p-3 text-xs">
                      <div className="flex justify-between gap-2 font-semibold text-foreground">
                        <span>{i + 1}. {item.question}</span>
                        {item.score != null && <span>{item.score}%</span>}
                      </div>
                      <p className="mt-1 text-muted-foreground">{item.answer || "No answer submitted."}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={Boolean(assigning)} onClose={() => setAssigning(null)} title="Assign session to reviewer" description={assigning ? `${assigning.user} · ${assigning.jobRole}` : ""} size="sm">
        <form onSubmit={handleAssign} className="space-y-5">
          {activeWorkers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active workers available. Create or activate a worker in Manage Workers first.</p>
          ) : (
            <FormSelect
              label="Select reviewer"
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              options={activeWorkers.map((w) => ({ value: w.id, label: `${w.name} (${w.specialty})` }))}
              required
            />
          )}
          <div className="flex justify-end gap-2">
            <SecondaryButton size="sm" onClick={() => setAssigning(null)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" size="sm" loading={assignBusy} disabled={activeWorkers.length === 0}>Assign session</PrimaryButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
