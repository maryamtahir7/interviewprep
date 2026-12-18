import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody, workerReviewSchema } from "@/lib/schemas";

export async function GET() {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const assignments = await prisma.workerAssignment.findMany({
    where: {
      workerId: user.id,
      sessionId: { not: null },
      status: { not: "COMPLETED" },
    },
    include: {
      reviews: { select: { answerId: true } },
      session: {
        include: {
          user: { select: { name: true } },
          jobRole: { select: { title: true } },
          sessionQuestions: {
            orderBy: { questionOrder: "asc" },
            include: {
              answer: {
                include: { feedback: true },
              },
            },
          },
        },
      },
    },
    orderBy: { assignedAt: "desc" },
  });

  const pendingItems = [];

  for (const a of assignments) {
    if (!a.session) continue;
    const reviewedIds = new Set(a.reviews.map((r) => r.answerId));
    for (const sq of a.session.sessionQuestions) {
      const ans = sq.answer;
      if (!ans || !ans.answerText.trim() || reviewedIds.has(ans.id)) continue;

      const summaryParts = [
        ...(ans.feedback?.strengths?.slice(0, 1) || []),
        ...(ans.feedback?.weaknesses?.slice(0, 1) || []),
      ];

      pendingItems.push({
        id: `${a.id}::${ans.id}`,
        assignmentId: a.id,
        answerId: ans.id,
        sessionId: a.session.id,
        user: a.session.user.name,
        jobRole: a.session.jobRole.title,
        question: sq.questionText,
        answer: ans.answerText,
        aiEvaluation: {
          score: Math.round(ans.totalScore ?? 0),
          summary: summaryParts.join(" ") || "AI evaluation pending or unavailable.",
        },
      });
    }
  }

  return NextResponse.json(pendingItems);
}

export async function POST(request) {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = workerReviewSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid review submission." },
      { status: 400 },
    );
  }

  const { feedback, score } = validation.data;
  let { assignmentId, answerId } = validation.data;

  // Also support compound ID `${assignmentId}::${answerId}`
  if ((!assignmentId || !answerId) && typeof parsedBody.data.id === "string" && parsedBody.data.id.includes("::")) {
    const [aId, ansId] = parsedBody.data.id.split("::");
    assignmentId = assignmentId || aId;
    answerId = answerId || ansId;
  }

  if (!assignmentId || !answerId) {
    return NextResponse.json({ message: "assignmentId and answerId are required." }, { status: 400 });
  }

  const assignment = await prisma.workerAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      session: {
        include: {
          user: { include: { preference: true } },
          jobRole: true,
          sessionQuestions: { include: { answer: true } },
        },
      },
    },
  });

  if (!assignment || (assignment.workerId !== user.id && user.role !== "ADMIN")) {
    return NextResponse.json({ message: "Assignment not found." }, { status: 404 });
  }

  const answerBelongsToSession = assignment.session?.sessionQuestions.some((sq) => sq.answer?.id === answerId);
  if (!answerBelongsToSession) {
    return NextResponse.json({ message: "Answer does not belong to this assignment." }, { status: 400 });
  }

  const review = await prisma.workerReview.upsert({
    where: {
      assignmentId_answerId: { assignmentId, answerId },
    },
    update: { feedback, score },
    create: { assignmentId, answerId, feedback, score },
  });

  // Check if all answered questions in this session now have a review
  const totalAnswersToReview = assignment.session.sessionQuestions.filter(
    (sq) => sq.answer && sq.answer.answerText.trim(),
  ).length;
  const totalReviewed = await prisma.workerReview.count({ where: { assignmentId } });

  const nextStatus = totalReviewed >= totalAnswersToReview ? "COMPLETED" : "IN_REVIEW";
  await prisma.workerAssignment.update({
    where: { id: assignmentId },
    data: {
      status: nextStatus,
      ...(nextStatus === "COMPLETED" ? { reviewedAt: new Date() } : {}),
    },
  });

  if (assignment.session.user?.preference?.reviewerFeedback !== false) {
    await prisma.notification.create({
      data: {
        userId: assignment.session.userId,
        title: "Reviewer feedback added",
        message: `A reviewer scored an answer in your ${assignment.session.jobRole.title} session (${Math.round(score)}%).`,
      },
    });
  }

  return NextResponse.json({ ok: true, reviewId: review.id, assignmentStatus: nextStatus }, { status: 201 });
}
