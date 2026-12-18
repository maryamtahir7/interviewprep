import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody, submitAnswerSchema } from "@/lib/schemas";

export async function POST(request, context) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await context.params;
  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = submitAnswerSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Answer is required." },
      { status: 400 },
    );
  }

  const { answer, questionOrder = 0 } = validation.data;

  const session = await prisma.interviewSession.findUnique({
    where: { id },
    include: { sessionQuestions: true },
  });

  if (!session || session.userId !== user.id) {
    return NextResponse.json({ message: "Interview session not found." }, { status: 404 });
  }

  if (session.status !== "IN_PROGRESS") {
    return NextResponse.json({ message: "This interview session is already closed." }, { status: 409 });
  }

  const sq = session.sessionQuestions.find((q) => q.questionOrder === questionOrder);
  if (!sq) {
    return NextResponse.json({ message: "Question not found in this session." }, { status: 404 });
  }

  const savedAnswer = await prisma.answer.upsert({
    where: { sessionQuestionId: sq.id },
    update: {
      answerText: answer,
      submittedAt: new Date(),
      // Reset evaluation status only if answer text changed
      evaluationStatus: "PENDING",
      evaluationError: null,
    },
    create: {
      sessionQuestionId: sq.id,
      answerText: answer,
      evaluationStatus: "PENDING",
    },
  });

  return NextResponse.json({
    ok: true,
    answerId: savedAnswer.id,
    questionOrder: sq.questionOrder,
  });
}
