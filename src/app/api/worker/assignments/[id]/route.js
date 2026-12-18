import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

const STATUS_MAP = {
  Pending: "PENDING",
  PENDING: "PENDING",
  "In review": "IN_REVIEW",
  IN_REVIEW: "IN_REVIEW",
  Completed: "COMPLETED",
  COMPLETED: "COMPLETED",
};

const updateAssignmentSchema = z.object({
  status: z.enum(["Pending", "In review", "Completed", "PENDING", "IN_REVIEW", "COMPLETED"]),
});

export async function PUT(request, context) {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  const assignment = await prisma.workerAssignment.findUnique({ where: { id } });
  if (!assignment || (assignment.workerId !== user.id && user.role !== "ADMIN")) {
    return NextResponse.json({ message: "Assignment not found." }, { status: 404 });
  }

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = updateAssignmentSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Invalid assignment status." }, { status: 400 });
  }

  const nextStatus = STATUS_MAP[validation.data.status];
  const updated = await prisma.workerAssignment.update({
    where: { id },
    data: {
      status: nextStatus,
      ...(nextStatus === "COMPLETED" ? { reviewedAt: new Date() } : {}),
    },
  });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
