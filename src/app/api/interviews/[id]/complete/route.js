import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { AiServiceError, evaluateInterviewAnswer } from "@/lib/ai/gemini";

export async function POST(request, context) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const rate = checkRateLimit(request, { bucket: `interview-complete:${user.id}`, limit: 15, windowMs: 10 * 60_000 });
  if (!rate.allowed) return rate.response;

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

  if (!session || session.userId !== user.id) {
    return NextResponse.json({ message: "Interview session not found." }, { status: 404 });
  }

  if (session.status === "COMPLETED") {
    return NextResponse.json({ id: session.id, status: "COMPLETED", overallScore: session.overallScore });
  }

  const unanswered = session.sessionQuestions.filter((sq) => !sq.answer);
  const toEvaluate = session.sessionQuestions.filter((sq) => sq.answer && sq.answer.evaluationStatus !== "COMPLETED");

  // 1. Batch-insert unanswered questions in 2 fast queries instead of 2*N sequential queries
  const batchUnansweredPromise = (async () => {
    if (unanswered.length === 0) return;
    const emptyTemplate = await evaluateInterviewAnswer({
      questionText: unanswered[0].questionText,
      answerText: "",
      jobRole: session.jobRole.title,
      interviewType: session.interviewType,
      difficulty: unanswered[0].difficulty,
      experienceLevel: session.experienceLevel,
    });

    const createdAnswers = await prisma.answer.createManyAndReturn({
      data: unanswered.map((sq) => ({
        sessionQuestionId: sq.id,
        answerText: "",
        relevanceScore: 0,
        technicalAccuracyScore: 0,
        clarityScore: 0,
        completenessScore: 0,
        communicationScore: 0,
        totalScore: 0,
        evaluationStatus: "COMPLETED",
      })),
    });

    await prisma.feedback.createMany({
      data: createdAnswers.map((ans) => ({
        answerId: ans.id,
        strengths: emptyTemplate.strengths,
        weaknesses: emptyTemplate.weaknesses,
        suggestions: emptyTemplate.suggestions,
        improvedAnswer: emptyTemplate.improvedAnswer,
      })),
    });
  })();

  // 2. Evaluate all answered questions concurrently with AI
  let failedEvaluations = 0;
  const evalPromise = Promise.all(
    toEvaluate.map(async (sq) => {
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
        return evaluation.totalScore;
      } catch (err) {
        failedEvaluations += 1;
        const errMsg = err instanceof AiServiceError ? err.message : "AI evaluation failed.";
        await prisma.answer.update({
          where: { id: sq.answer.id },
          data: {
            evaluationStatus: "FAILED",
            evaluationError: errMsg,
          },
        });
        return 0;
      }
    }),
  );

  const [, evaluatedScores] = await Promise.all([batchUnansweredPromise, evalPromise]);

  const alreadyCompletedSum = session.sessionQuestions
    .filter((sq) => sq.answer?.evaluationStatus === "COMPLETED")
    .reduce((acc, sq) => acc + (sq.answer?.totalScore ?? 0), 0);
  const newScoresSum = evaluatedScores.reduce((acc, s) => acc + s, 0);
  const totalCount = session.sessionQuestions.length;
  const overallScore = totalCount > 0 ? Math.round((alreadyCompletedSum + newScoresSum) / totalCount) : 0;

  await Promise.all([
    prisma.interviewSession.update({
      where: { id: session.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        overallScore,
      },
    }),
    prisma.notification.create({
      data: {
        userId: user.id,
        title: "Interview completed",
        message: `Your ${session.jobRole.title} (${session.interviewType}) interview scored ${overallScore}%.`,
      },
    }),
  ]);

  return NextResponse.json({
    id: session.id,
    overallScore,
    failedEvaluations,
  });
}
