import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

function uniqueItems(lists, fallback) {
  const seen = new Set();
  const result = [];
  for (const list of lists) {
    for (const item of list || []) {
      const clean = item.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        result.push(clean);
      }
      if (result.length >= 5) return result;
    }
  }
  return result.length > 0 ? result : fallback;
}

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
        include: {
          answer: {
            include: {
              feedback: true,
              workerReviews: {
                include: {
                  assignment: { include: { worker: { select: { name: true } } } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!session) {
    return NextResponse.json({ message: "We couldn't find results for that interview." }, { status: 404 });
  }

  // Allow owner, admin, or assigned worker
  let allowed = session.userId === user.id || user.role === "ADMIN";
  if (!allowed && user.role === "WORKER") {
    const assignment = await prisma.workerAssignment.findFirst({
      where: { sessionId: session.id, workerId: user.id },
    });
    allowed = Boolean(assignment);
  }

  if (!allowed) {
    return NextResponse.json({ message: "We couldn't find results for that interview." }, { status: 404 });
  }

  const questions = session.sessionQuestions.map((sq) => ({
    id: sq.id,
    answerId: sq.answer?.id || null,
    order: sq.questionOrder,
    text: sq.questionText,
    difficulty: sq.difficulty,
    answer: sq.answer?.answerText || "",
    score: Math.round(sq.answer?.totalScore ?? 0),
    evaluationStatus: sq.answer?.evaluationStatus || "PENDING",
    evaluationError: sq.answer?.evaluationError || null,
    criteria: {
      relevance: Math.round(sq.answer?.relevanceScore ?? 0),
      technical: Math.round(sq.answer?.technicalAccuracyScore ?? 0),
      clarity: Math.round(sq.answer?.clarityScore ?? 0),
      completeness: Math.round(sq.answer?.completenessScore ?? 0),
      communication: Math.round(sq.answer?.communicationScore ?? 0),
    },
    strengths: sq.answer?.feedback?.strengths || [],
    weaknesses: sq.answer?.feedback?.weaknesses || [],
    suggestions: sq.answer?.feedback?.suggestions || [],
    improvedAnswer: sq.answer?.feedback?.improvedAnswer || "",
    workerReviews: (sq.answer?.workerReviews || []).map((wr) => ({
      id: wr.id,
      reviewer: wr.assignment?.worker?.name || "Reviewer",
      score: Math.round(wr.score),
      feedback: wr.feedback,
      reviewedAt: wr.createdAt,
    })),
  }));

  const evaluatedAnswered = questions.filter((q) => q.evaluationStatus === "COMPLETED" && q.answer.trim());
  const divisor = evaluatedAnswered.length || questions.length || 1;
  const avgMetric = (key) =>
    Math.round((evaluatedAnswered.length ? evaluatedAnswered : questions).reduce((acc, q) => acc + q.criteria[key], 0) / divisor);

  const criteria = [
    { key: "relevance", label: "Relevance (25%)", score: avgMetric("relevance") },
    { key: "technical", label: "Technical accuracy (30%)", score: avgMetric("technical") },
    { key: "clarity", label: "Clarity (20%)", score: avgMetric("clarity") },
    { key: "completeness", label: "Completeness (15%)", score: avgMetric("completeness") },
    { key: "communication", label: "Communication (10%)", score: avgMetric("communication") },
  ];

  const strengths = uniqueItems(
    evaluatedAnswered.map((q) => q.strengths),
    ["Complete at least one answer with AI evaluation to see strengths."],
  );
  const weaknesses = uniqueItems(
    evaluatedAnswered.map((q) => q.weaknesses),
    ["Unanswered or failed questions need review."],
  );
  const suggestions = uniqueItems(
    evaluatedAnswered.map((q) => q.suggestions),
    ["Submit detailed answers for tailored improvement advice."],
  );

  const highlightSource =
    [...evaluatedAnswered].sort((a, b) => a.score - b.score)[0] ||
    questions.find((q) => q.improvedAnswer) ||
    questions[0];

  const hasFailedEvaluations = questions.some((q) => q.evaluationStatus === "FAILED");

  return NextResponse.json({
    interview: {
      id: session.id,
      date: (session.completedAt || session.createdAt).toISOString().slice(0, 10),
      jobRole: session.jobRole.title,
      type: session.interviewType,
      difficulty: session.difficulty,
      experienceLevel: session.experienceLevel,
      questions: session.totalQuestions,
      status: session.status,
    },
    overall: Math.round(session.overallScore ?? 0),
    hasFailedEvaluations,
    criteria,
    questions,
    strengths,
    weaknesses,
    suggestions,
    improvedAnswer: {
      question: highlightSource?.text || "",
      original: highlightSource?.answer || "No answer recorded for this question.",
      improved: highlightSource?.improvedAnswer || "",
    },
  });
}
