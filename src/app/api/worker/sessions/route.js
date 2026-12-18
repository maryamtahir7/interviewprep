import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const STATUS_TO_UI = {
  PENDING: "Pending",
  IN_REVIEW: "In review",
  COMPLETED: "Completed",
};

export async function GET() {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const assignments = await prisma.workerAssignment.findMany({
    where: { workerId: user.id },
    include: {
      session: {
        include: {
          user: { select: { name: true } },
          jobRole: { select: { title: true } },
        },
      },
    },
    orderBy: { assignedAt: "desc" },
  });

  return NextResponse.json(
    assignments.map((a) => ({
      id: a.id,
      sessionId: a.sessionId,
      user: a.session?.user?.name || "General review task",
      jobRole: a.session?.jobRole?.title || a.taskTitle || "General",
      type: a.session?.interviewType || "Review",
      assignedOn: a.assignedAt.toISOString().slice(0, 10),
      status: STATUS_TO_UI[a.status] || a.status,
      rawStatus: a.status,
    })),
  );
}
