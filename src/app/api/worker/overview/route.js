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

  const [assignments, reviews] = await Promise.all([
    prisma.workerAssignment.findMany({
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
    }),
    prisma.workerReview.findMany({
      where: { assignment: { workerId: user.id } },
      include: {
        assignment: {
          include: {
            session: {
              include: {
                user: { select: { name: true } },
                jobRole: { select: { title: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const completedAssignments = assignments.filter((a) => a.status === "COMPLETED" && a.reviewedAt);
  const avgHours = completedAssignments.length
    ? Math.max(
        1,
        Math.round(
          completedAssignments.reduce(
            (acc, a) => acc + (a.reviewedAt.getTime() - a.assignedAt.getTime()) / 3_600_000,
            0,
          ) / completedAssignments.length,
        ),
      )
    : 0;

  // Weekly reviews (Mon..Sun of current week)
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const orderedDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyMap = new Map(orderedDays.map((d) => [d, 0]));
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  for (const r of reviews) {
    if (r.createdAt >= sevenDaysAgo) {
      const label = dayNames[r.createdAt.getDay()];
      weeklyMap.set(label, (weeklyMap.get(label) || 0) + 1);
    }
  }

  const activity = reviews.slice(0, 6).map((r) => ({
    id: r.id,
    text: `Submitted review for ${r.assignment?.session?.user?.name || "candidate"} — ${r.assignment?.session?.jobRole?.title || "Session"}`,
    when: r.createdAt.toISOString().slice(0, 10),
  }));

  const nextUp = assignments
    .filter((a) => a.status !== "COMPLETED")
    .slice(0, 4)
    .map((a) => ({
      id: a.id,
      sessionId: a.sessionId,
      user: a.session?.user?.name || "Review task",
      jobRole: a.session?.jobRole?.title || a.taskTitle,
      type: a.session?.interviewType || "Review",
      assignedOn: a.assignedAt.toISOString().slice(0, 10),
      status: STATUS_TO_UI[a.status] || a.status,
    }));

  return NextResponse.json({
    summary: {
      assigned: assignments.length,
      pending: assignments.filter((a) => a.status !== "COMPLETED").length,
      completed: reviews.length,
      averageTurnaroundHours: avgHours,
    },
    weekly: orderedDays.map((label) => ({ label, reviews: weeklyMap.get(label) || 0 })),
    activity,
    nextUp,
  });
}
