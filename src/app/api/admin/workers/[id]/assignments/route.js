import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

const assignSchema = z.object({
  sessionId: z.string().trim().min(1).optional(),
  task: z.string().trim().min(2).max(200).optional(),
});

export async function POST(request, context) {
  const { user: adminUser, error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id: workerId } = await context.params;
  const worker = await prisma.user.findUnique({ where: { id: workerId } });
  if (!worker || worker.role !== "WORKER") {
    return NextResponse.json({ message: "Worker not found." }, { status: 404 });
  }

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = assignSchema.safeParse(parsedBody.data);
  if (!validation.success || (!validation.data.sessionId && !validation.data.task)) {
    return NextResponse.json({ message: "Provide a sessionId or task description." }, { status: 400 });
  }

  const { sessionId, task } = validation.data;
  let resolvedTask = task || "";

  if (sessionId) {
    const session = await prisma.interviewSession.findUnique({
      where: { id: sessionId },
      include: { user: { select: { name: true } }, jobRole: { select: { title: true } } },
    });
    if (!session) {
      return NextResponse.json({ message: "Interview session not found." }, { status: 404 });
    }
    resolvedTask = resolvedTask || `${session.user.name} · ${session.jobRole.title} (${session.interviewType})`;
  }

  const assignment = await prisma.workerAssignment.create({
    data: {
      workerId,
      sessionId: sessionId || null,
      assignedBy: adminUser.id,
      taskTitle: resolvedTask,
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      userId: workerId,
      title: "New review assignment",
      message: `Admin assigned you: ${resolvedTask}`,
    },
  });

  return NextResponse.json({ ok: true, assignmentId: assignment.id }, { status: 201 });
}
