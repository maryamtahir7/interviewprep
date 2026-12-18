import "server-only";
import { z } from "zod";
import { getEnvVar } from "@/lib/env";
import { questionPools } from "@/data/mockQuestions";

export class AiServiceError extends Error {
  constructor(message, code = "AI_ERROR", status = 502) {
    super(message);
    this.name = "AiServiceError";
    this.code = code;
    this.status = status;
  }
}

const generatedQuestionsResponseSchema = z.object({
  questions: z
    .array(
      z.object({
        text: z.string().trim().min(10).max(1000),
        difficulty: z.enum(["Easy", "Medium", "Hard"]).optional(),
        category: z.string().trim().max(80).optional(),
      }),
    )
    .min(1),
});

const evaluationResponseSchema = z.object({
  relevanceScore: z.coerce.number().min(0).max(100),
  technicalAccuracyScore: z.coerce.number().min(0).max(100),
  clarityScore: z.coerce.number().min(0).max(100),
  completenessScore: z.coerce.number().min(0).max(100),
  communicationScore: z.coerce.number().min(0).max(100),
  strengths: z.array(z.string().trim().min(3).max(300)).min(1).max(6),
  weaknesses: z.array(z.string().trim().min(3).max(300)).min(1).max(6),
  suggestions: z.array(z.string().trim().min(3).max(300)).min(1).max(6),
  improvedAnswer: z.string().trim().min(20).max(3000),
});

const clampScore = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

/**
 * Server-side weighted score formula:
 * Relevance 25% + Technical Accuracy 30% + Clarity 20% + Completeness 15% + Communication 10%
 */
export function computeWeightedScore({
  relevanceScore,
  technicalAccuracyScore,
  clarityScore,
  completenessScore,
  communicationScore,
}) {
  return Math.round(
    clampScore(relevanceScore) * 0.25 +
      clampScore(technicalAccuracyScore) * 0.3 +
      clampScore(clarityScore) * 0.2 +
      clampScore(completenessScore) * 0.15 +
      clampScore(communicationScore) * 0.1,
  );
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText ?? "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: locate outermost JSON object in case the model wrapped text around it
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        // Fall through
      }
    }
    throw new AiServiceError("AI service output was not valid JSON.", "AI_MALFORMED_JSON", 502);
  }
}

async function callGroqJson(prompt, apiKey) {
  const model = getEnvVar("GROQ_MODEL") || getEnvVar("model") || "openai/gpt-oss-20b";
  const endpoint = "https://api.groq.com/openai/v1/chat/completions";

  const sendRequest = async (useJsonFormat) => {
    try {
      return await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.6,
          ...(useJsonFormat ? { response_format: { type: "json_object" } } : {}),
          messages: [
            {
              role: "system",
              content: "You are a strict JSON API. Always respond with valid JSON only and no markdown fences.",
            },
            { role: "user", content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(35_000),
      });
    } catch (err) {
      throw new AiServiceError(
        err?.name === "TimeoutError"
          ? "AI service timed out while generating a response. Please retry."
          : "Unable to reach the Groq AI service right now. Please try again.",
        "AI_NETWORK_ERROR",
        502,
      );
    }
  };

  let response = await sendRequest(true);
  if (response.status === 400) {
    // Some models on Groq do not allow response_format=json_object; retry with plain JSON prompt
    response = await sendRequest(false);
  }

  if (!response.ok) {
    const status = response.status === 429 ? 429 : 502;
    throw new AiServiceError(
      status === 429
        ? "AI rate limit reached. Please wait a moment and try again."
        : "Groq AI service returned an unexpected error. Please retry.",
      "AI_UPSTREAM_ERROR",
      status,
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AiServiceError("AI service returned unreadable output.", "AI_INVALID_JSON", 502);
  }

  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText || typeof rawText !== "string") {
    throw new AiServiceError("AI service returned an empty response.", "AI_EMPTY_RESPONSE", 502);
  }

  return extractJsonObject(rawText);
}

async function callGeminiJson(prompt, apiKey) {
  const model = getEnvVar("GEMINI_MODEL", "gemini-2.5-flash");
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.65,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(35_000),
    });
  } catch (err) {
    throw new AiServiceError(
      err?.name === "TimeoutError"
        ? "AI service timed out while generating a response. Please retry."
        : "Unable to reach the AI service right now. Please try again.",
      "AI_NETWORK_ERROR",
      502,
    );
  }

  if (!response.ok) {
    const status = response.status === 429 ? 429 : 502;
    throw new AiServiceError(
      status === 429
        ? "AI quota limit reached. Please wait a moment and try again."
        : "AI service returned an unexpected error. Please retry.",
      "AI_UPSTREAM_ERROR",
      status,
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AiServiceError("AI service returned unreadable output.", "AI_INVALID_JSON", 502);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText || typeof rawText !== "string") {
    throw new AiServiceError("AI service returned an empty response.", "AI_EMPTY_RESPONSE", 502);
  }

  return extractJsonObject(rawText);
}

async function callAiJson(prompt) {
  const groqKey = getEnvVar("GROQ_API_KEY");
  if (groqKey && !groqKey.startsWith("replace-with")) {
    return callGroqJson(prompt, groqKey);
  }

  const geminiKey = getEnvVar("GEMINI_API_KEY");
  if (geminiKey && !geminiKey.startsWith("replace-with")) {
    return callGeminiJson(prompt, geminiKey);
  }

  throw new AiServiceError(
    "No AI provider key is configured on the server. Set GROQ_API_KEY (or GEMINI_API_KEY) in .env.",
    "AI_NOT_CONFIGURED",
    503,
  );
}

function buildFallbackQuestions({ interviewType, topic, difficulty, count }) {
  const poolKey = interviewType || (topic === "Behavioral" ? "Behavioral" : topic === "HR & Culture" ? "HR" : "Technical");
  const pool = questionPools[poolKey] || questionPools.Technical;
  const offset = difficulty === "Easy" ? 0 : difficulty === "Medium" ? 5 : 10;
  return Array.from({ length: count }, (_, i) => ({
    text: pool[(offset + i) % pool.length],
    difficulty,
    category: poolKey,
    isFallback: true,
  }));
}

export async function generateInterviewQuestions({
  interviewType = "Technical",
  field = "Computer Science",
  jobRole,
  experienceLevel = "Beginner",
  difficulty = "Medium",
  count = 5,
  topic,
}) {
  const focus = topic ? `Topic focus: ${topic}.` : `Field of study: ${field}.`;
  const prompt = [
    "You are an expert interview designer creating realistic mock interview questions.",
    `Generate exactly ${count} distinct, non-repetitive ${interviewType} interview questions for a ${experienceLevel}-level ${jobRole} candidate.`,
    focus,
    `Target difficulty: ${difficulty}.`,
    "Mix conceptual and practical questions where appropriate for the role and interview type.",
    "Return ONLY valid JSON matching this exact schema:",
    `{ "questions": [ { "text": "string", "difficulty": "${difficulty}", "category": "${interviewType}" } ] }`,
    `The "questions" array MUST contain ${count} items.`,
  ].join("\n");

  try {
    const raw = await callAiJson(prompt);
    const parsed = generatedQuestionsResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AiServiceError("AI returned questions in an invalid format.", "AI_SCHEMA_ERROR", 502);
    }

    const seen = new Set();
    const valid = [];
    for (const q of parsed.data.questions) {
      const normalized = q.text.trim();
      if (!seen.has(normalized.toLowerCase())) {
        seen.add(normalized.toLowerCase());
        valid.push({
          text: normalized,
          difficulty: q.difficulty || difficulty,
          category: q.category || interviewType,
          isFallback: false,
        });
      }
      if (valid.length === count) break;
    }

    if (valid.length < count) {
      throw new AiServiceError(
        `AI generated ${valid.length} unique questions instead of ${count}. Please retry.`,
        "AI_INCOMPLETE_RESPONSE",
        502,
      );
    }

    return valid;
  } catch (err) {
    if (getEnvVar("ALLOW_AI_FALLBACK") === "true") {
      return buildFallbackQuestions({ interviewType, topic, difficulty, count });
    }
    throw err;
  }
}

export async function evaluateInterviewAnswer({
  questionText,
  answerText,
  jobRole,
  interviewType,
  difficulty,
  experienceLevel,
}) {
  const trimmed = String(answerText ?? "").trim();
  if (!trimmed) {
    return {
      relevanceScore: 0,
      technicalAccuracyScore: 0,
      clarityScore: 0,
      completenessScore: 0,
      communicationScore: 0,
      totalScore: 0,
      strengths: ["No answer was submitted for this question."],
      weaknesses: ["Leaving a question unanswered results in zero marks for this item."],
      suggestions: ["Attempt an answer even if you are unsure; outline how you would reason through it."],
      improvedAnswer:
        "Structure your response by stating the core concept directly, explaining why it matters in practice, and giving one concrete example or trade-off.",
    };
  }

  const prompt = [
    "You are a constructive, rigorous interview evaluator.",
    "Evaluate the candidate's answer strictly and fairly based ONLY on the question and the submitted answer.",
    "Do NOT award high scores automatically; a vague, off-topic, or one-sentence answer should score low.",
    "Do NOT claim the score predicts hiring probability.",
    `Role: ${jobRole} | Interview Type: ${interviewType} | Difficulty: ${difficulty} | Experience Level: ${experienceLevel}`,
    `Question: ${questionText}`,
    `Candidate Answer: ${trimmed}`,
    "",
    "Score each dimension from 0 to 100:",
    "- relevanceScore (25% weight): Does it directly answer what was asked?",
    "- technicalAccuracyScore (30% weight): Are concepts, terminology, or reasoning accurate?",
    "- clarityScore (20% weight): Is it clearly organized and easy to follow?",
    "- completenessScore (15% weight): Does it cover key points, examples, or trade-offs?",
    "- communicationScore (10% weight): Professional tone, conciseness, and articulation.",
    "",
    "Return ONLY valid JSON matching this schema:",
    `{
  "relevanceScore": 0-100,
  "technicalAccuracyScore": 0-100,
  "clarityScore": 0-100,
  "completenessScore": 0-100,
  "communicationScore": 0-100,
  "strengths": ["1-3 specific strengths observed in the answer"],
  "weaknesses": ["1-3 specific gaps or inaccuracies"],
  "suggestions": ["2-3 concrete, actionable improvements"],
  "improvedAnswer": "A strong, realistic sample answer tailored to this exact question"
}`,
  ].join("\n");

  const raw = await callAiJson(prompt);
  const parsed = evaluationResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AiServiceError("AI evaluation response failed schema validation.", "AI_SCHEMA_ERROR", 502);
  }

  const scores = {
    relevanceScore: clampScore(parsed.data.relevanceScore),
    technicalAccuracyScore: clampScore(parsed.data.technicalAccuracyScore),
    clarityScore: clampScore(parsed.data.clarityScore),
    completenessScore: clampScore(parsed.data.completenessScore),
    communicationScore: clampScore(parsed.data.communicationScore),
  };

  return {
    ...scores,
    totalScore: computeWeightedScore(scores),
    strengths: parsed.data.strengths,
    weaknesses: parsed.data.weaknesses,
    suggestions: parsed.data.suggestions,
    improvedAnswer: parsed.data.improvedAnswer,
  };
}
