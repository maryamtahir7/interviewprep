"use client";

import { useMemo, useState } from "react";
import { ClipboardPlus, Pencil, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, DataTable, FilterDropdown, IconButton, Modal, PageHeader, PersonCell, PrimaryButton, SearchBar, StatusBadge } from "@/components/common";
import { EntityFormModal } from "@/components/dashboard/EntityFormModal";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { reviewTasks } from "@/data/mockUsers";

const specialties = ["Software Engineering", "Data Science", "Artificial Intelligence", "HR & Behavioral", "Business"];
const createWorkerFields = [
  { name: "name", label: "Full name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "specialty", label: "Specialty", type: "select", options: specialties, required: true },
  { name: "password", label: "Initial password (leave blank to auto-generate)", type: "password", required: false },
];
const editWorkerFields = [
  { name: "name", label: "Full name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "specialty", label: "Specialty", type: "select", options: specialties, required: true },
];
const assignFields = [{ name: "task", label: "Review task", type: "select", options: reviewTasks, required: true }];

export default function WorkersPage() {
  const query = useServiceQuery(["admin", "workers"], adminService.getWorkers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dialog, setDialog] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((w) => (!term || `${w.name} ${w.email} ${w.specialty}`.toLowerCase().includes(term)) && (!status || w.status === status));
  }, [query.data, search, status]);

  const done = async (message) => {
    await query.refetch();
    setDialog(null);
    toast.success(message);
  };

  const toggle = async (worker) => {
    const next = worker.status === "Active" ? "Inactive" : "Active";
    try {
      await adminService.updateWorker(worker.id, { status: next });
      await query.refetch();
      toast.success(`${worker.name} is now ${next.toLowerCase()}.`);
    } catch (err) {
      toast.error(err?.message || "Could not update worker status.");
    }
  };

  const columns = [
    { key: "name", header: "Worker", render: (w) => <PersonCell name={w.name} detail={w.email} /> },
    { key: "specialty", header: "Specialty" },
    { key: "currentTask", header: "Current task", render: (w) => w.currentTask || <span className="text-muted-foreground">Unassigned</span> },
    { key: "assigned", header: "Open" },
    { key: "completed", header: "Completed" },
    { key: "status", header: "Status", render: (w) => <StatusBadge status={w.status} /> },
    {
      key: "actions", header: "Actions", align: "right",
      render: (w) => (
        <div className="flex justify-end gap-0.5">
          <IconButton label={`Assign task to ${w.name}`} onClick={() => setDialog({ mode: "assign", worker: w })}><ClipboardPlus /></IconButton>
          <IconButton label={`Edit ${w.name}`} onClick={() => setDialog({ mode: "edit", worker: w })}><Pencil /></IconButton>
          <IconButton label={`${w.status === "Active" ? "Deactivate" : "Activate"} ${w.name}`} onClick={() => toggle(w)}><Power /></IconButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Admin" title="Manage Workers" description="Workers review sessions and question quality."
        actions={<PrimaryButton onClick={() => setDialog({ mode: "add" })}><Plus /> Add worker</PrimaryButton>} />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable caption="Workers" columns={columns} rows={rows} emptyTitle="No workers match"
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search workers" label="Search workers" />
                <FilterDropdown label="Statuses" value={status} onChange={setStatus} options={["Active", "Inactive"]} />
              </>
            }
          />
        )}
      </AsyncView>

      {dialog?.mode === "add" && (
        <EntityFormModal open onClose={() => setDialog(null)} title="Add worker" fields={createWorkerFields} initial={{ name: "", email: "", specialty: "", password: "" }} submitLabel="Create worker"
          onSubmit={async (values) => {
            try {
              const payload = { ...values, password: values.password?.trim() || undefined };
              const created = await adminService.addWorker(payload);
              await done(`${values.name} added.`);
              if (created.temporaryPassword) {
                setCreatedCredentials({ email: created.email, password: created.temporaryPassword });
              }
            } catch (err) {
              toast.error(err?.message || "Could not create worker.");
            }
          }} />
      )}
      {dialog?.mode === "edit" && (
        <EntityFormModal key={dialog.worker.id} open onClose={() => setDialog(null)} title="Edit worker" fields={editWorkerFields} initial={dialog.worker} submitLabel="Save changes"
          onSubmit={async (values) => {
            try {
              await adminService.updateWorker(dialog.worker.id, values);
              await done("Worker updated.");
            } catch (err) {
              toast.error(err?.message || "Could not update worker.");
            }
          }} />
      )}
      {dialog?.mode === "assign" && (
        <EntityFormModal key={`assign-${dialog.worker.id}`} open onClose={() => setDialog(null)} title="Assign review task" description={`Choose a task for ${dialog.worker.name}.`}
          fields={assignFields} initial={{ task: dialog.worker.currentTask || "" }} submitLabel="Assign"
          onSubmit={async (values) => {
            try {
              await adminService.assignWorker(dialog.worker.id, values.task);
              await done(`Task assigned to ${dialog.worker.name}.`);
            } catch (err) {
              toast.error(err?.message || "Could not assign task.");
            }
          }} />
      )}

      <Modal open={Boolean(createdCredentials)} onClose={() => setCreatedCredentials(null)} title="Worker credentials created" description="Share this one-time password securely with the reviewer." size="sm"
        footer={<PrimaryButton size="sm" onClick={() => setCreatedCredentials(null)}>Done</PrimaryButton>}>
        {createdCredentials && (
          <div className="space-y-2 rounded-xl bg-muted p-4 text-sm">
            <p><span className="font-semibold">Email:</span> {createdCredentials.email}</p>
            <p><span className="font-semibold">Temporary password:</span> <code className="rounded bg-card px-2 py-0.5">{createdCredentials.password}</code></p>
          </div>
        )}
      </Modal>
    </>
  );
}
