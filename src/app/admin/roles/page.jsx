"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AsyncView, Card, ConfirmationDialog, EmptyState, IconButton, PageHeader, PrimaryButton } from "@/components/common";
import { EntityFormModal } from "@/components/dashboard/EntityFormModal";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { roleCategories } from "@/data/mockUsers";

const roleFields = [
  { name: "title", label: "Role title", required: true },
  { name: "category", label: "Category", type: "select", options: roleCategories, required: true },
];

export default function RolesPage() {
  const query = useServiceQuery(["admin", "roles"], adminService.getJobRoles);
  const [dialog, setDialog] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const done = async (message) => {
    await query.refetch();
    setDialog(null);
    setDeleting(null);
    toast.success(message);
  };

  return (
    <>
      <PageHeader eyebrow="Admin" title="Job Roles" description="Roles are grouped by category and offered when users set up an interview."
        actions={<PrimaryButton onClick={() => setDialog({ mode: "add" })}><Plus /> Add job role</PrimaryButton>} />
      <AsyncView query={query} loading="cards">
        {(roles) => (
          <div className="grid gap-6 md:grid-cols-2">
            {roleCategories.map((category) => {
              const items = roles.filter((role) => role.category === category);
              return (
                <Card key={category} title={category} description={`${items.length} ${items.length === 1 ? "role" : "roles"}`} bodyClassName="p-0">
                  {items.length === 0 ? (
                    <EmptyState title="No roles in this category" className="m-4 border-0 bg-transparent py-6" />
                  ) : (
                    <ul className="divide-y">
                      {items.map((role) => (
                        <li key={role.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{role.title}</p>
                            <p className="text-xs text-muted-foreground">{role.questions} questions</p>
                          </div>
                          <div className="flex gap-0.5">
                            <IconButton label={`Edit ${role.title}`} onClick={() => setDialog({ mode: "edit", role })}><Pencil /></IconButton>
                            <IconButton label={`Delete ${role.title}`} className="hover:text-destructive" onClick={() => setDeleting(role)}><Trash2 /></IconButton>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </AsyncView>

      {dialog?.mode === "add" && (
        <EntityFormModal open onClose={() => setDialog(null)} title="Add job role" fields={roleFields} initial={{ title: "", category: "" }} submitLabel="Add role"
          onSubmit={async (values) => {
            try {
              await adminService.addJobRole(values);
              await done(`${values.title} added.`);
            } catch (err) {
              toast.error(err?.message || "Could not add job role.");
            }
          }} />
      )}
      {dialog?.mode === "edit" && (
        <EntityFormModal key={dialog.role.id} open onClose={() => setDialog(null)} title="Edit job role" fields={roleFields} initial={dialog.role} submitLabel="Save changes"
          onSubmit={async (values) => {
            try {
              await adminService.updateJobRole(dialog.role.id, values);
              await done("Job role updated.");
            } catch (err) {
              toast.error(err?.message || "Could not update job role.");
            }
          }} />
      )}
      <ConfirmationDialog open={Boolean(deleting)} onCancel={() => setDeleting(null)} destructive title="Delete this job role?"
        description={`${deleting?.title ?? "This role"} will be removed if it has no linked sessions or questions.`} confirmLabel="Delete role"
        onConfirm={async () => {
          try {
            await adminService.deleteJobRole(deleting.id);
            await done(`${deleting.title} deleted.`);
          } catch (err) {
            toast.error(err?.message || "Could not delete job role.");
            setDeleting(null);
          }
        }} />
    </>
  );
}
