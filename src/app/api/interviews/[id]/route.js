import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

export async function GET(_request, context) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await context.params;

  const session = await prisma.interviewSession.findUnique({
    where: { id },
    include: {
      jobRole: true,
      sessionQuestions: {
        orderBy: { questionOrder: "asc" },
        include: { answer: true },
      },
    },
  });

  if (!session || (session.userId !== user.id && user.role !== "ADMIN")) {
    return NextResponse.json({ message: "We couldn't find that interview." }, { status: 404 });
  }

  const answers = {};
  for (const sq of session.sessionQuestions) {
    if (sq.answer) {
      answers[sq.questionOrder] = sq.answer.answerText;
    }
  }

  return NextResponse.json({
    id: session.id,
    status: session.status,
    config: {
      type: session.interviewType,
      jobRole: session.jobRole.title,
      experienceLevel: session.experienceLevel,
      difficulty: session.difficulty,
      count: session.totalQuestions,
    },
    questions: session.sessionQuestions.map((sq) => ({
      id: sq.id,
      order: sq.questionOrder,
      text: sq.questionText,
      difficulty: sq.difficulty,
    })),
    answers,
  });
}

const updateSessionSchema = z.object({
  status: z.enum(["IN_PROGRESS", "CANCELLED"]),
});

export async function PUT(request, context) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await context.params;
  const session = await prisma.interviewSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) {
    return NextResponse.json({ message: "Interview session not found." }, { status: 404 });
  }

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = updateSessionSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Invalid session update." }, { status: 400 });
  }

  if (session.status === "COMPLETED") {
    return NextResponse.json({ message: "Completed interviews cannot be modified." }, { status: 409 });
  }

  const updated = await prisma.interviewSession.update({
    where: { id },
    data: { status: validation.data.status },
  });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
