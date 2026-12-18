import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { AiServiceError, generateInterviewQuestions } from "@/lib/ai/gemini";
import { createInterviewSchema, readJsonBody } from "@/lib/schemas";

const STATUS_TO_UI = {
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Abandoned",
};

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const sessions = await prisma.interviewSession.findMany({
    where: { userId: user.id },
    include: { jobRole: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    sessions.map((s) => ({
      id: s.id,
      date: s.createdAt.toISOString().slice(0, 10),
      jobRole: s.jobRole.title,
      type: s.interviewType,
      difficulty: s.difficulty,
      experienceLevel: s.experienceLevel,
      score: s.overallScore != null ? Math.round(s.overallScore) : null,
      status: STATUS_TO_UI[s.status] || s.status,
      questions: s.totalQuestions,
    })),
  );
}

export async function POST(request) {
  const { user, error } = await requireAuth(["USER", "ADMIN"]);
  if (error) return error;

  const rate = checkRateLimit(request, { bucket: `interview-create:${user.id}`, limit: 10, windowMs: 10 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = createInterviewSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid interview configuration." },
      { status: 400 },
    );
  }

  const { type, field, jobRole, experienceLevel, difficulty, count } = validation.data;

  try {
    const [generated, settings, existingRole] = await Promise.all([
      generateInterviewQuestions({
        interviewType: type,
        field,
        jobRole,
        experienceLevel,
        difficulty,
        count,
      }),
      prisma.platformSetting.findUnique({ where: { key: "default" } }),
      prisma.jobRole.findUnique({ where: { title: jobRole } }),
    ]);

    const roleRecord =
      existingRole ||
      (await prisma.jobRole.create({
        data: {
          title: jobRole,
          category: field.includes("Data") || field.includes("AI") ? "Data & AI" : field === "Business" ? "Business" : "Engineering",
          description: `${jobRole} interview track`,
        },
      }));

    const session = await prisma.$transaction(
      async (tx) => {
        const createdQuestions = await tx.question.createManyAndReturn({
          data: generated.map((item) => ({
            questionText: item.text,
            category: type,
            difficulty: item.difficulty || difficulty,
            questionType: type,
            jobRoleId: roleRecord.id,
            source: "AI",
            status: settings?.autoFlag ? "FLAGGED" : "PENDING",
            flagReason: settings?.autoFlag ? "Held for quality review by platform auto-flag rule" : null,
          })),
        });

        return tx.interviewSession.create({
          data: {
            userId: user.id,
            jobRoleId: roleRecord.id,
            interviewType: type,
            difficulty,
            experienceLevel,
            totalQuestions: count,
            status: "IN_PROGRESS",
            sessionQuestions: {
              create: createdQuestions.map((q, index) => ({
                questionId: q.id,
                questionText: q.questionText,
                questionOrder: index,
                difficulty: q.difficulty,
              })),
            },
          },
          include: {
            jobRole: true,
            sessionQuestions: { orderBy: { questionOrder: "asc" } },
          },
        });
      },
      { maxWait: 15_000, timeout: 30_000 },
    );

    return NextResponse.json(
      {
        id: session.id,
        config: {
          type: session.interviewType,
          field,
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
        answers: {},
        isFallback: generated.some((q) => q.isFallback),
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof AiServiceError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    console.error("Create interview error:", err.message);
    return NextResponse.json({ message: "Unable to create interview session right now." }, { status: 500 });
  }
}
