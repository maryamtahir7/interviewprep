import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jobRoleSchema, readJsonBody } from "@/lib/schemas";
import { invalidateJobsCache } from "../route";

async function updateRole(request, context) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = jobRoleSchema.partial().safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid job role update." },
      { status: 400 },
    );
  }

  try {
    const existing = await prisma.jobRole.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "Job role not found." }, { status: 404 });
    }

    const updated = await prisma.jobRole.update({
      where: { id },
      data: validation.data,
      include: { _count: { select: { questions: true } } },
    });

    invalidateJobsCache();
    return NextResponse.json({
      id: updated.id,
      title: updated.title,
      category: updated.category,
      description: updated.description,
      questions: updated._count.questions,
    });
  } catch (err) {
    console.error("Update job role error:", err.message);
    return NextResponse.json({ message: "Unable to update job role." }, { status: 500 });
  }
}

export async function PUT(request, context) {
  return updateRole(request, context);
}

export async function PATCH(request, context) {
  return updateRole(request, context);
}

export async function DELETE(_request, context) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;

  try {
    const role = await prisma.jobRole.findUnique({
      where: { id },
      include: { _count: { select: { sessions: true, questions: true } } },
    });
    if (!role) {
      return NextResponse.json({ message: "Job role not found." }, { status: 404 });
    }

    if (role._count.sessions > 0 || role._count.questions > 0) {
      return NextResponse.json(
        {
          message: `Cannot delete "${role.title}" because it is linked to ${role._count.sessions} session(s) and ${role._count.questions} question(s).`,
        },
        { status: 409 },
      );
    }

    await prisma.jobRole.delete({ where: { id } });
    invalidateJobsCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete job role error:", err.message);
    return NextResponse.json({ message: "Unable to delete job role." }, { status: 500 });
  }
}
