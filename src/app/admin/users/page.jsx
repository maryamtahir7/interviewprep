"use client";

import { useMemo, useState } from "react";
import { Ban, Eye, Pencil, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, ConfirmationDialog, DataTable, FilterDropdown, IconButton, Modal, PageHeader, PersonCell, ScoreText, SearchBar, SecondaryButton, StatusBadge } from "@/components/common";
import { EntityFormModal } from "@/components/dashboard/EntityFormModal";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { fields, jobRoleOptions } from "@/data/mockQuestions";
import { formatDate } from "@/utils/format";

export default function UsersPage() {
  const query = useServiceQuery(["admin", "users"], adminService.getUsers);
  const rolesQuery = useServiceQuery(["public", "jobs"], adminService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;

  const formFields = [
    { name: "name", label: "Full name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "field", label: "Field of study", type: "select", options: fields, required: true },
    { name: "targetRole", label: "Target job role", type: "select", options: availableRoles, required: true },
    { name: "status", label: "Account status", type: "select", options: ["Active", "Inactive", "Suspended"], required: true },
  ];

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [field, setField] = useState("");
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((u) =>
      (!term || `${u.name} ${u.email} ${u.targetRole}`.toLowerCase().includes(term)) && (!status || u.status === status) && (!field || u.field === field));
  }, [query.data, search, status, field]);

  const setAccountStatus = async (user, nextStatus) => {
    try {
      await adminService.updateUser(user.id, { status: nextStatus });
      await query.refetch();
      toast.success(`${user.name} is now ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      toast.error(err?.message || "Could not update user status.");
    }
  };

  const saveEdit = async (values) => {
    try {
      await adminService.updateUser(editing.id, values);
      await query.refetch();
      setEditing(null);
      toast.success("User updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update user.");
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await adminService.deleteUser(deleting.id);
      await query.refetch();
      toast.success(`${deleting.name} was deleted.`);
      setDeleting(null);
    } catch (err) {
      toast.error(err?.message || "Could not delete user.");
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: "name", header: "User", render: (u) => <PersonCell name={u.name} detail={u.email} /> },
    { key: "field", header: "Field" },
    { key: "targetRole", header: "Target role" },
    { key: "interviews", header: "Interviews" },
    { key: "avgScore", header: "Avg. score", render: (u) => <ScoreText score={u.avgScore} suffix="%" /> },
    { key: "status", header: "Status", render: (u) => <StatusBadge status={u.status} /> },
    {
      key: "actions", header: "Actions", align: "right",
      render: (u) => (
        <div className="flex justify-end gap-0.5">
          <IconButton label={`View ${u.name}`} onClick={() => setViewing(u)}><Eye /></IconButton>
          <IconButton label={`Edit ${u.name}`} onClick={() => setEditing(u)}><Pencil /></IconButton>
          <IconButton
            label={`${u.status === "Active" ? "Deactivate" : "Activate"} ${u.name}`}
            onClick={() => setAccountStatus(u, u.status === "Active" ? "Inactive" : "Active")}
          >
            <Power />
          </IconButton>
          {u.status !== "Suspended" && (
            <IconButton label={`Suspend ${u.name}`} onClick={() => setAccountStatus(u, "Suspended")}><Ban /></IconButton>
          )}
          <IconButton label={`Delete ${u.name}`} className="hover:text-destructive" onClick={() => setDeleting(u)}><Trash2 /></IconButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="Admin" title="Manage Users" description="View, edit, activate, suspend or remove student accounts." />
      <AsyncView query={query} loading="table">
        {() => (
          <DataTable caption="Users" columns={columns} rows={rows} emptyTitle="No users match"
            toolbar={
              <>
                <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email or role" label="Search users" />
                <FilterDropdown label="Statuses" value={status} onChange={setStatus} options={["Active", "Inactive", "Suspended"]} />
                <FilterDropdown label="Fields" value={field} onChange={setField} options={fields} />
              </>
            }
          />
        )}
      </AsyncView>

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name ?? ""} description={viewing?.email}
        footer={<SecondaryButton size="sm" onClick={() => setViewing(null)}>Close</SecondaryButton>}>
        {viewing && (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[["Status", <StatusBadge key="s" status={viewing.status} />], ["Joined", formatDate(viewing.joined)], ["Field of study", viewing.field], ["Target role", viewing.targetRole], ["Interviews", viewing.interviews], ["Average score", `${viewing.avgScore}%`]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>

      {editing && <EntityFormModal key={editing.id} open onClose={() => setEditing(null)} title="Edit user" fields={formFields} initial={editing} submitLabel="Save changes" onSubmit={saveEdit} />}

      <ConfirmationDialog open={Boolean(deleting)} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} loading={busy} destructive
        title="Delete this user?" description={`${deleting?.name ?? "This user"} and their interview history will be permanently removed.`} confirmLabel="Delete user" />
    </>
  );
}
