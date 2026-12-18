import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { questionSchema, readJsonBody } from "@/lib/schemas";

function formatQuestion(q) {
  return {
    id: q.id,
    text: q.questionText,
    category: q.category,
    difficulty: q.difficulty,
    questionType: q.questionType,
    jobRole: q.jobRole?.title || "",
    jobRoleId: q.jobRoleId,
    source: q.source === "ADMIN" ? "Curated" : "AI",
    status: q.status,
    flagged: q.status === "FLAGGED",
    flagReason: q.flagReason || "",
    suggestion: q.suggestion || "",
  };
}

async function handleUpdate(request, context) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = questionSchema.partial().safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid question update." },
      { status: 400 },
    );
  }

  const { text, category, jobRole, difficulty, questionType, status, flagged, flagReason } = validation.data;

  try {
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "Question not found." }, { status: 404 });
    }

    let jobRoleId;
    if (jobRole) {
      const roleRecord = await prisma.jobRole.findUnique({ where: { title: jobRole } });
      if (!roleRecord) {
        return NextResponse.json({ message: `Job role "${jobRole}" was not found.` }, { status: 404 });
      }
      jobRoleId = roleRecord.id;
    }

    const nextStatus =
      status ?? (flagged === true ? "FLAGGED" : flagged === false ? "APPROVED" : undefined);

    const updated = await prisma.question.update({
      where: { id },
      data: {
        ...(text !== undefined ? { questionText: text } : {}),
        ...(category !== undefined ? { category, questionType: questionType || category } : {}),
        ...(difficulty !== undefined ? { difficulty } : {}),
        ...(jobRoleId !== undefined ? { jobRoleId } : {}),
        ...(nextStatus !== undefined ? { status: nextStatus } : {}),
        ...(flagReason !== undefined ? { flagReason } : flagged === false ? { flagReason: null } : {}),
      },
      include: { jobRole: { select: { title: true } } },
    });

    return NextResponse.json(formatQuestion(updated));
  } catch (err) {
    console.error("Update question error:", err.message);
    return NextResponse.json({ message: "Unable to update question." }, { status: 500 });
  }
}

export async function PUT(request, context) {
  return handleUpdate(request, context);
}

export async function PATCH(request, context) {
  return handleUpdate(request, context);
}

export async function DELETE(_request, context) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  try {
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "Question not found." }, { status: 404 });
    }
    await prisma.question.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete question error:", err.message);
    return NextResponse.json({ message: "Unable to delete question." }, { status: 500 });
  }
}
