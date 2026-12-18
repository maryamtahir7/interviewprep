import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { readJsonBody, saveQuestionsSchema } from "@/lib/schemas";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const saved = await prisma.savedQuestion.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    saved.map((q) => ({
      id: q.id,
      text: q.questionText,
      topic: q.topic,
      difficulty: q.difficulty,
      jobRole: q.jobRole,
      createdAt: q.createdAt,
    })),
  );
}

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = saveQuestionsSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Invalid saved questions payload." }, { status: 400 });
  }

  await prisma.savedQuestion.createMany({
    data: validation.data.questions.map((item) => ({
      userId: user.id,
      questionText: item.text,
      topic: item.topic || "General",
      difficulty: item.difficulty || "Medium",
      jobRole: item.jobRole || "General",
    })),
    skipDuplicates: true,
  });

  const allSaved = await prisma.savedQuestion.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    allSaved.map((q) => ({
      id: q.id,
      text: q.questionText,
      topic: q.topic,
      difficulty: q.difficulty,
      jobRole: q.jobRole,
      createdAt: q.createdAt,
    })),
    { status: 201 },
  );
}
