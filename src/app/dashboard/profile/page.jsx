"use client";

import { useRef, useState } from "react";
import { Pencil, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, Card, PageHeader, PrimaryButton, SecondaryButton } from "@/components/common";
import { FormInput, FormSelect, FormTextarea } from "@/components/forms";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "@/hooks/useForm";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { userService } from "@/services/userService";
import { educationLevels, experienceLevels, fields, jobRoleOptions } from "@/data/mockQuestions";
import { email, required } from "@/utils/validation";

const rules = { name: [required("Name")], email: [required("Email"), email()], targetRole: [required("Target job role")] };

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [skills, setSkills] = useState(user.skills ?? []);
  const [newSkill, setNewSkill] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);
  const form = useForm(user, rules);
  const rolesQuery = useServiceQuery(["public", "jobs"], userService.getJobRoles);
  const availableRoles = rolesQuery.data?.length ? rolesQuery.data.map((r) => r.title) : jobRoleOptions;

  const startEditing = () => {
    form.reset(user);
    setSkills(user.skills ?? []);
    setEditing(true);
  };

  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !skills.some((item) => item.toLowerCase() === skill.toLowerCase())) setSkills([...skills, skill]);
    setNewSkill("");
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const updated = await userService.uploadAvatar(file);
      updateUser(updated);
      toast.success("Avatar updated.");
    } catch (err) {
      toast.error(err?.message || "Avatar upload is not configured or failed.");
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const save = form.handleSubmit(async (values) => {
    try {
      const updated = await userService.updateProfile({
        name: values.name,
        email: values.email,
        education: values.education,
        university: values.university,
        fieldOfStudy: values.fieldOfStudy,
        experienceLevel: values.experienceLevel,
        targetRole: values.targetRole,
        bio: values.bio,
        skills,
      });
      updateUser(updated);
      setEditing(false);
      toast.success("Profile saved.");
    } catch (err) {
      toast.error(err?.message || "Your profile could not be updated.");
    }
  });

  const details = [
    ["Education", user.education], ["University", user.university], ["Field of study", user.fieldOfStudy],
    ["Experience level", user.experienceLevel], ["Target job role", user.targetRole],
  ];

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="This information is used to tailor your interview questions."
        actions={!editing && <PrimaryButton onClick={startEditing}><Pencil /> Edit profile</PrimaryButton>}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card className="h-fit">
          <div className="flex flex-col items-center text-center">
            <Avatar name={user.name} avatarUrl={user.avatarUrl} size="lg" />
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} className="sr-only" />
            <SecondaryButton size="sm" className="mt-4" loading={uploadingAvatar} onClick={() => fileInputRef.current?.click()}>
              <Upload /> Change photo
            </SecondaryButton>
            <h2 className="mt-4 text-xl font-semibold text-foreground">{user.name}</h2>
            <p className="break-all text-sm text-muted-foreground">{user.email}</p>
            <span className="mt-3 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">{user.targetRole || "No target role yet"}</span>
            {user.bio && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{user.bio}</p>}
          </div>
        </Card>

        {editing ? (
          <Card title="Edit profile" description="Changes are saved to your account.">
            <form onSubmit={save} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormInput label="Full name" required {...form.field("name")} />
                <FormInput label="Email" type="email" required {...form.field("email")} />
                <FormSelect label="Education" options={educationLevels} {...form.field("education")} />
                <FormInput label="University" {...form.field("university")} />
                <FormSelect label="Field of study" options={fields} {...form.field("fieldOfStudy")} />
                <FormSelect label="Experience level" options={experienceLevels} {...form.field("experienceLevel")} />
              </div>
              <FormSelect label="Target job role" options={availableRoles} placeholder="Select a role" required {...form.field("targetRole")} />
              <FormTextarea label="Short bio" rows={3} {...form.field("bio")} />
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">Skills</p>
                <ul className="mb-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li key={skill} className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pl-3 pr-1 text-sm font-medium text-foreground">
                      {skill}
                      <button type="button" aria-label={`Remove ${skill}`} onClick={() => setSkills(skills.filter((item) => item !== skill))} className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-card">
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                  {skills.length === 0 && <li className="text-sm text-muted-foreground">No skills added yet.</li>}
                </ul>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <FormInput aria-label="New skill" placeholder="Add a skill" value={newSkill} onChange={(event) => setNewSkill(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSkill(); } }} />
                  <SecondaryButton onClick={addSkill}><Plus /> Add</SecondaryButton>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t pt-5">
                <SecondaryButton onClick={() => setEditing(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" loading={form.submitting}>Save changes</PrimaryButton>
              </div>
            </form>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card title="Education & goals">
              <dl className="grid gap-5 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
                    <dd className="mt-1 text-foreground">{value || "Not provided"}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card title="Skills">
              {user.skills?.length ? (
                <ul className="flex flex-wrap gap-2">
                  {user.skills.map((skill) => (
                    <li key={skill} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-foreground">{skill}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No skills added yet. Edit your profile to add some.</p>
              )}
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
