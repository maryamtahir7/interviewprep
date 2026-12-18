import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { AiServiceError, evaluateInterviewAnswer } from "@/lib/ai/gemini";
import { readJsonBody } from "@/lib/schemas";

const evaluateBodySchema = z.object({
  sessionId: z.string().trim().min(1),
  answerId: z.string().trim().min(1).optional(),
  forceRetry: z.boolean().optional().default(true),
});

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const rate = checkRateLimit(request, { bucket: `ai-eval:${user.id}`, limit: 20, windowMs: 5 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = evaluateBodySchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Valid sessionId is required." }, { status: 400 });
  }

  const { sessionId, answerId, forceRetry } = validation.data;

  const session = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    include: {
      jobRole: true,
      sessionQuestions: {
        orderBy: { questionOrder: "asc" },
        include: { answer: { include: { feedback: true } } },
      },
    },
  });

  if (!session || session.userId !== user.id) {
    return NextResponse.json({ message: "Interview session not found." }, { status: 404 });
  }

  const targets = session.sessionQuestions.filter((sq) => {
    if (!sq.answer) return false;
    if (answerId && sq.answer.id !== answerId) return false;
    if (forceRetry) return sq.answer.evaluationStatus !== "COMPLETED" || Boolean(answerId);
    return sq.answer.evaluationStatus !== "COMPLETED";
  });

  if (targets.length === 0) {
    return NextResponse.json({ ok: true, evaluatedCount: 0, failedCount: 0 });
  }

  let evaluatedCount = 0;
  let failedCount = 0;
  let lastError = null;

  await Promise.all(
    targets.map(async (sq) => {
      try {
        const evaluation = await evaluateInterviewAnswer({
          questionText: sq.questionText,
          answerText: sq.answer.answerText,
          jobRole: session.jobRole.title,
          interviewType: session.interviewType,
          difficulty: sq.difficulty,
          experienceLevel: session.experienceLevel,
        });

        await Promise.all([
          prisma.answer.update({
            where: { id: sq.answer.id },
            data: {
              relevanceScore: evaluation.relevanceScore,
              technicalAccuracyScore: evaluation.technicalAccuracyScore,
              clarityScore: evaluation.clarityScore,
              completenessScore: evaluation.completenessScore,
              communicationScore: evaluation.communicationScore,
              totalScore: evaluation.totalScore,
              evaluationStatus: "COMPLETED",
              evaluationError: null,
            },
          }),
          prisma.feedback.upsert({
            where: { answerId: sq.answer.id },
            update: {
              strengths: evaluation.strengths,
              weaknesses: evaluation.weaknesses,
              suggestions: evaluation.suggestions,
              improvedAnswer: evaluation.improvedAnswer,
            },
            create: {
              answerId: sq.answer.id,
              strengths: evaluation.strengths,
              weaknesses: evaluation.weaknesses,
              suggestions: evaluation.suggestions,
              improvedAnswer: evaluation.improvedAnswer,
            },
          }),
        ]);
        evaluatedCount += 1;
      } catch (err) {
        failedCount += 1;
        lastError = err instanceof AiServiceError ? err.message : "AI evaluation failed.";
        await prisma.answer.update({
          where: { id: sq.answer.id },
          data: {
            evaluationStatus: "FAILED",
            evaluationError: lastError,
          },
        });
      }
    }),
  );

  // Recompute session overallScore across all questions (unanswered questions count as 0)
  const refreshed = await prisma.sessionQuestion.findMany({
    where: { sessionId: session.id },
    include: { answer: true },
  });
  const totalScoreSum = refreshed.reduce((acc, sq) => acc + (sq.answer?.totalScore ?? 0), 0);
  const overallScore = refreshed.length > 0 ? Math.round(totalScoreSum / refreshed.length) : 0;

  await prisma.interviewSession.update({
    where: { id: session.id },
    data: { overallScore },
  });

  if (evaluatedCount === 0 && failedCount > 0) {
    return NextResponse.json(
      { message: lastError || "AI evaluation failed. Your answers have been preserved — please retry.", evaluatedCount, failedCount },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, evaluatedCount, failedCount, overallScore });
}
