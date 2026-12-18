import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

export async function GET() {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  // Gather questions from sessions assigned to this worker
  const assignments = await prisma.workerAssignment.findMany({
    where: { workerId: user.id, sessionId: { not: null } },
    include: {
      session: {
        include: {
          jobRole: { select: { title: true } },
          sessionQuestions: {
            orderBy: { questionOrder: "asc" },
            include: { question: true },
          },
        },
      },
    },
    orderBy: { assignedAt: "desc" },
  });

  const sets = [];
  for (const a of assignments) {
    if (!a.session) continue;
    const questions = a.session.sessionQuestions
      .filter((sq) => sq.question)
      .map((sq) => ({
        id: sq.question.id,
        text: sq.question.questionText,
        difficulty: sq.question.difficulty,
        flagged: sq.question.status === "FLAGGED",
        suggestion: sq.question.suggestion || "",
      }));
    if (questions.length > 0) {
      sets.push({
        id: a.id,
        title: `${a.session.jobRole.title} — ${a.session.interviewType}, ${a.session.difficulty}`,
        jobRole: a.session.jobRole.title,
        assignedOn: a.assignedAt.toISOString().slice(0, 10),
        questions,
      });
    }
  }

  return NextResponse.json(sets);
}

const workerQuestionActionSchema = z.object({
  questionId: z.string().trim().min(1),
  flagged: z.boolean().optional(),
  flagReason: z.string().trim().max(300).optional(),
  suggestion: z.string().trim().min(5).max(1000).optional(),
});

export async function POST(request) {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = workerQuestionActionSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid question review action." },
      { status: 400 },
    );
  }

  const { questionId, flagged, flagReason, suggestion } = validation.data;

  // Verify this question appears in a session assigned to this worker (unless ADMIN)
  if (user.role === "WORKER") {
    const allowed = await prisma.workerAssignment.findFirst({
      where: {
        workerId: user.id,
        session: {
          sessionQuestions: { some: { questionId } },
        },
      },
    });
    if (!allowed) {
      return NextResponse.json({ message: "You can only review questions from your assigned sessions." }, { status: 403 });
    }
  }

  const updated = await prisma.question.update({
    where: { id: questionId },
    data: {
      ...(flagged !== undefined
        ? {
            status: flagged ? "FLAGGED" : "PENDING",
            flagReason: flagged ? flagReason || "Flagged by reviewer for quality check" : null,
          }
        : {}),
      ...(suggestion !== undefined ? { suggestion } : {}),
    },
  });

  return NextResponse.json({
    id: updated.id,
    flagged: updated.status === "FLAGGED",
    suggestion: updated.suggestion || "",
  });
}
