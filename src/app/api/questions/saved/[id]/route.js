import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function DELETE(_request, context) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await context.params;
  const existing = await prisma.savedQuestion.findUnique({ where: { id } });
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ message: "Saved question not found." }, { status: 404 });
  }

  await prisma.savedQuestion.delete({ where: { id } });

  const remaining = await prisma.savedQuestion.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    remaining.map((q) => ({
      id: q.id,
      text: q.questionText,
      topic: q.topic,
      difficulty: q.difficulty,
      jobRole: q.jobRole,
      createdAt: q.createdAt,
    })),
  );
}
