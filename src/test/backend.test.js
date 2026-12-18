import { describe, expect, it } from "vitest";
import { computeWeightedScore, evaluateInterviewAnswer, generateInterviewQuestions, AiServiceError } from "@/lib/ai/gemini";
import { createInterviewSchema, registerSchema, submitAnswerSchema, workerReviewSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/lib/rateLimit";

describe("AI weighted evaluation score", () => {
  it("computes the exact 25/30/20/15/10 weighted total and clamps out-of-range inputs", () => {
    const score = computeWeightedScore({
      relevanceScore: 80, // 20
      technicalAccuracyScore: 90, // 27
      clarityScore: 70, // 14
      completenessScore: 60, // 9
      communicationScore: 100, // 10
    });
    expect(score).toBe(80);

    expect(
      computeWeightedScore({
        relevanceScore: 150,
        technicalAccuracyScore: -10,
        clarityScore: 100,
        completenessScore: 100,
        communicationScore: 100,
      }),
    ).toBe(70); // 25 + 0 + 20 + 15 + 10
  });

  it("returns zeroed evaluation deterministically for blank answers without calling Gemini", async () => {
    const result = await evaluateInterviewAnswer({
      questionText: "Explain closures.",
      answerText: "   ",
      jobRole: "Frontend Developer",
      interviewType: "Technical",
      difficulty: "Easy",
      experienceLevel: "Beginner",
    });
    expect(result.totalScore).toBe(0);
    expect(result.relevanceScore).toBe(0);
    expect(result.weaknesses.length).toBeGreaterThan(0);
  });

  it("throws AiServiceError when GEMINI_API_KEY is missing and fallback is disabled", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    const prevFallback = process.env.ALLOW_AI_FALLBACK;
    delete process.env.GEMINI_API_KEY;
    process.env.ALLOW_AI_FALLBACK = "false";

    await expect(
      generateInterviewQuestions({
        interviewType: "Technical",
        field: "Computer Science",
        jobRole: "Frontend Developer",
        experienceLevel: "Beginner",
        difficulty: "Medium",
        count: 5,
      }),
    ).rejects.toBeInstanceOf(AiServiceError);

    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    if (prevFallback !== undefined) process.env.ALLOW_AI_FALLBACK = prevFallback;
  });
});

describe("API Zod validation schemas", () => {
  it("validates public registration and rejects mismatched passwords", () => {
    const bad = registerSchema.safeParse({
      fullName: "Ali Khan",
      email: "ali@example.com",
      password: "Password1",
      confirmPassword: "Password2",
      educationLevel: "Bachelor's degree",
      fieldOfStudy: "Computer Science",
      targetRole: "Frontend Developer",
    });
    expect(bad.success).toBe(false);

    const good = registerSchema.safeParse({
      fullName: "Ali Khan",
      email: "ALI@EXAMPLE.COM",
      password: "Password1",
      confirmPassword: "Password1",
      educationLevel: "Bachelor's degree",
      fieldOfStudy: "Computer Science",
      targetRole: "Frontend Developer",
    });
    expect(good.success).toBe(true);
    if (good.success) expect(good.data.email).toBe("ali@example.com");
  });

  it("enforces valid question counts (5, 10, 15, 20) and answer bounds", () => {
    const badCount = createInterviewSchema.safeParse({
      type: "Technical",
      field: "Computer Science",
      jobRole: "Backend Developer",
      experienceLevel: "Beginner",
      difficulty: "Medium",
      count: 7,
    });
    expect(badCount.success).toBe(false);

    const shortAns = submitAnswerSchema.safeParse({ answer: "hi", questionOrder: 0 });
    expect(shortAns.success).toBe(false);

    const badReview = workerReviewSchema.safeParse({ feedback: "Too short", score: 120 });
    expect(badReview.success).toBe(false);
  });
});

describe("Rate limiting", () => {
  it("blocks requests exceeding the bucket threshold", () => {
    const fakeReq = new Request("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.77" },
    });
    expect(checkRateLimit(fakeReq, { bucket: "test-bucket", limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    expect(checkRateLimit(fakeReq, { bucket: "test-bucket", limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    const third = checkRateLimit(fakeReq, { bucket: "test-bucket", limit: 2, windowMs: 60_000 });
    expect(third.allowed).toBe(false);
    expect(third.response.status).toBe(429);
  });
});
