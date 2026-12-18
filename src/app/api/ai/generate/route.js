import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { AiServiceError, generateInterviewQuestions } from "@/lib/ai/gemini";
import { generateQuestionsSchema, readJsonBody } from "@/lib/schemas";

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const rate = checkRateLimit(request, { bucket: `ai-gen:${user.id}`, limit: 15, windowMs: 5 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = generateQuestionsSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid question generation settings." },
      { status: 400 },
    );
  }

  const { topic, difficulty, jobRole, count } = validation.data;
  const interviewType = topic === "Behavioral" ? "Behavioral" : topic === "HR & Culture" ? "HR" : "Technical";

  try {
    const questions = await generateInterviewQuestions({
      interviewType,
      topic,
      jobRole,
      difficulty,
      experienceLevel: user.profile?.experienceLevel || "Beginner",
      count,
    });

    return NextResponse.json(
      questions.map((q, index) => ({
        id: `gen-${Date.now()}-${index}`,
        text: q.text,
        difficulty: q.difficulty,
        category: q.category,
        topic,
        jobRole,
        isFallback: Boolean(q.isFallback),
      })),
    );
  } catch (err) {
    if (err instanceof AiServiceError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    console.error("AI generate error:", err.message);
    return NextResponse.json({ message: "Unable to generate questions right now." }, { status: 500 });
  }
}
