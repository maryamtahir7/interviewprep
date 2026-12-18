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
    createdAt: q.createdAt,
  };
}

export async function GET(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const difficulty = searchParams.get("difficulty") || undefined;
  const jobRole = searchParams.get("jobRole") || undefined;
  const search = searchParams.get("search")?.trim() || undefined;
  const statusParam = searchParams.get("status") || undefined;

  const where = {
    ...(category ? { category } : {}),
    ...(difficulty ? { difficulty } : {}),
    ...(jobRole ? { jobRole: { title: jobRole } } : {}),
    ...(search ? { questionText: { contains: search, mode: "insensitive" } } : {}),
    ...(user.role === "USER" ? { status: "APPROVED" } : statusParam ? { status: statusParam } : {}),
  };

  try {
    const questions = await prisma.question.findMany({
      where,
      include: { jobRole: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json(questions.map(formatQuestion));
  } catch (err) {
    console.error("Get questions error:", err.message);
    return NextResponse.json({ message: "Unable to load questions." }, { status: 500 });
  }
}

export async function POST(request) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = questionSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid question input." },
      { status: 400 },
    );
  }

  const { text, category, jobRole, difficulty, questionType } = validation.data;

  try {
    const roleRecord = await prisma.jobRole.findUnique({ where: { title: jobRole } });
    if (!roleRecord) {
      return NextResponse.json({ message: `Job role "${jobRole}" was not found.` }, { status: 404 });
    }

    const created = await prisma.question.create({
      data: {
        questionText: text,
        category,
        difficulty,
        questionType: questionType || category,
        jobRoleId: roleRecord.id,
        source: "ADMIN",
        status: "APPROVED",
      },
      include: { jobRole: { select: { title: true } } },
    });

    return NextResponse.json(formatQuestion(created), { status: 201 });
  } catch (err) {
    console.error("Create question error:", err.message);
    return NextResponse.json({ message: "Unable to create question." }, { status: 500 });
  }
}
