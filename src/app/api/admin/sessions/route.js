import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const STATUS_TO_UI = {
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Abandoned",
};

export async function GET() {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const sessions = await prisma.interviewSession.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      jobRole: { select: { title: true } },
      workerAssignments: {
        include: { worker: { select: { id: true, name: true } } },
        orderBy: { assignedAt: "desc" },
        take: 1,
      },
      sessionQuestions: {
        orderBy: { questionOrder: "asc" },
        include: { answer: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json(
    sessions.map((s) => {
      const assignment = s.workerAssignments[0];
      const uiStatus =
        assignment && assignment.status !== "COMPLETED" && s.status === "COMPLETED"
          ? "Under review"
          : STATUS_TO_UI[s.status] || s.status;

      return {
        id: s.id,
        user: s.user.name,
        userEmail: s.user.email,
        type: s.interviewType,
        jobRole: s.jobRole.title,
        difficulty: s.difficulty,
        date: s.createdAt.toISOString().slice(0, 10),
        score: s.overallScore != null ? Math.round(s.overallScore) : null,
        status: uiStatus,
        rawStatus: s.status,
        questions: s.totalQuestions,
        reviewer: assignment?.worker?.name || "—",
        reviewerId: assignment?.worker?.id || null,
        answersSummary: s.sessionQuestions.map((sq) => ({
          id: sq.id,
          question: sq.questionText,
          answer: sq.answer?.answerText || "",
          score: sq.answer?.totalScore != null ? Math.round(sq.answer.totalScore) : null,
        })),
      };
    }),
  );
}
