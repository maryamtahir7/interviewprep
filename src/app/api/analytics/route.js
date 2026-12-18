import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const STATUS_TO_UI = {
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Abandoned",
};

function computeStreakDays(dates) {
  if (!dates.length) return 0;
  const uniqueDays = [...new Set(dates.map((d) => d.toISOString().slice(0, 10)))].sort().reverse();
  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00Z`);
    const curr = new Date(`${uniqueDays[i]}T00:00:00Z`);
    const diffDays = Math.round((prev - curr) / 86_400_000);
    if (diffDays === 1) streak += 1;
    else break;
  }
  return streak;
}

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const sessions = await prisma.interviewSession.findMany({
    where: { userId: user.id },
    include: {
      jobRole: { select: { title: true } },
      sessionQuestions: {
        include: { answer: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const completedSessions = sessions.filter((s) => s.status === "COMPLETED");
  const scores = completedSessions.map((s) => Math.round(s.overallScore ?? 0));
  const completedCount = completedSessions.length;
  const averageScore = completedCount ? Math.round(scores.reduce((a, b) => a + b, 0) / completedCount) : 0;
  const highestScore = completedCount ? Math.max(...scores) : 0;

  const allAnswers = sessions.flatMap((s) =>
    s.sessionQuestions.map((sq) => sq.answer).filter((a) => a && a.answerText.trim().length > 0),
  );
  const questionsPracticed = allAnswers.length;
  const practiceHours = Number(((questionsPracticed * 3) / 60).toFixed(1));
  const streakDays = computeStreakDays(sessions.map((s) => s.createdAt));

  const scoreTrend = completedSessions.map((s) => ({
    label: (s.completedAt || s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    score: Math.round(s.overallScore ?? 0),
  }));

  // Monthly started vs completed
  const monthBuckets = new Map();
  for (const s of sessions) {
    const key = s.createdAt.toISOString().slice(0, 7);
    const label = s.createdAt.toLocaleDateString("en-US", { month: "short" });
    if (!monthBuckets.has(key)) monthBuckets.set(key, { label, started: 0, completed: 0 });
    const entry = monthBuckets.get(key);
    entry.started += 1;
    if (s.status === "COMPLETED") entry.completed += 1;
  }
  const completion = [...monthBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([, val]) => val);

  // Average across 5 dimensions from evaluated answers
  const evaluated = allAnswers.filter((a) => a.evaluationStatus === "COMPLETED");
  const avgField = (field) =>
    evaluated.length ? Math.round(evaluated.reduce((acc, a) => acc + (a[field] ?? 0), 0) / evaluated.length) : 0;

  const skills = [
    { skill: "Relevance", score: avgField("relevanceScore") },
    { skill: "Technical accuracy", score: avgField("technicalAccuracyScore") },
    { skill: "Clarity", score: avgField("clarityScore") },
    { skill: "Completeness", score: avgField("completenessScore") },
    { skill: "Communication", score: avgField("communicationScore") },
  ];

  // Category / interview type performance
  const byCategory = new Map();
  for (const s of completedSessions) {
    const key = `${s.interviewType} (${s.jobRole.title})`;
    if (!byCategory.has(key)) byCategory.set(key, []);
    byCategory.get(key).push(s.overallScore ?? 0);
  }
  const strengthsWeaknesses = [...byCategory.entries()]
    .map(([area, vals]) => {
      const score = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      return { area, score, kind: score >= 70 ? "strength" : "weakness" };
    })
    .slice(0, 6);

  // Skill improvement (earlier vs latest completed sessions)
  let skillImprovement = [];
  if (completedSessions.length >= 2) {
    const mid = Math.max(1, Math.floor(completedSessions.length / 2));
    const earlyAnswers = completedSessions
      .slice(0, mid)
      .flatMap((s) => s.sessionQuestions.map((sq) => sq.answer))
      .filter((a) => a && a.evaluationStatus === "COMPLETED" && a.answerText.trim());
    const lateAnswers = completedSessions
      .slice(mid)
      .flatMap((s) => s.sessionQuestions.map((sq) => sq.answer))
      .filter((a) => a && a.evaluationStatus === "COMPLETED" && a.answerText.trim());

    if (earlyAnswers.length && lateAnswers.length) {
      const avgOf = (list, field) => Math.round(list.reduce((acc, a) => acc + (a[field] ?? 0), 0) / list.length);
      skillImprovement = [
        { skill: "Communication", from: avgOf(earlyAnswers, "communicationScore"), to: avgOf(lateAnswers, "communicationScore") },
        { skill: "Technical accuracy", from: avgOf(earlyAnswers, "technicalAccuracyScore"), to: avgOf(lateAnswers, "technicalAccuracyScore") },
        { skill: "Clarity", from: avgOf(earlyAnswers, "clarityScore"), to: avgOf(lateAnswers, "clarityScore") },
        { skill: "Completeness", from: avgOf(earlyAnswers, "completenessScore"), to: avgOf(lateAnswers, "completenessScore") },
      ];
    }
  }

  // Strengths & weaknesses summary + next steps
  const sortedSkills = [...skills].sort((a, b) => b.score - a.score);
  const topSkill = evaluated.length ? sortedSkills[0] : null;
  const weakestSkill = evaluated.length ? sortedSkills[sortedSkills.length - 1] : null;

  const recommendedNextSteps = [];
  if (completedCount === 0) {
    recommendedNextSteps.push("Start your first 5-question mock interview to establish your baseline score.");
    recommendedNextSteps.push("Complete your profile skills and target job role for better-tailored questions.");
  } else {
    if (weakestSkill && weakestSkill.score < 75) {
      recommendedNextSteps.push(`Focus on ${weakestSkill.skill} (currently ${weakestSkill.score}%): add concrete examples and trade-offs.`);
    }
    if (sessions.some((s) => s.status === "IN_PROGRESS")) {
      recommendedNextSteps.push("Resume your in-progress interview session from the Mock Interview lobby.");
    }
    recommendedNextSteps.push("Try increasing difficulty on your target role to stretch technical depth.");
  }

  const recentSessions = [...sessions]
    .reverse()
    .slice(0, 5)
    .map((s) => ({
      id: s.id,
      date: s.createdAt.toISOString().slice(0, 10),
      jobRole: s.jobRole.title,
      type: s.interviewType,
      difficulty: s.difficulty,
      score: s.overallScore != null ? Math.round(s.overallScore) : null,
      status: STATUS_TO_UI[s.status] || s.status,
      questions: s.totalQuestions,
    }));

  return NextResponse.json({
    summary: {
      completed: completedCount,
      averageScore,
      highestScore,
      questionsPracticed,
      practiceHours,
      streakDays,
    },
    scoreTrend,
    completion,
    skills,
    strengthsWeaknesses,
    skillImprovement,
    topSkill,
    weakestSkill,
    recommendedNextSteps,
    recentSessions,
  });
}
