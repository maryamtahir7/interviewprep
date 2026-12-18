import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const STATUS_TO_UI = {
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Abandoned",
};

export async function GET() {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    totalWorkers,
    totalInterviews,
    activeUsers,
    recentUsers,
    allSessions,
    usersWithCompleted,
    workerReviews,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.interviewSession.count(),
    prisma.user.count({
      where: {
        role: "USER",
        status: "ACTIVE",
        OR: [{ sessions: { some: { createdAt: { gte: thirtyDaysAgo } } } }, { createdAt: { gte: thirtyDaysAgo } }],
      },
    }),
    prisma.user.findMany({
      where: { role: "USER" },
      include: { profile: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.interviewSession.findMany({
      include: {
        user: { select: { name: true } },
        jobRole: { select: { title: true } },
        workerAssignments: { include: { worker: { select: { name: true } } }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "USER" },
      select: {
        id: true,
        createdAt: true,
        sessions: { where: { status: "COMPLETED" }, select: { overallScore: true } },
      },
    }),
    prisma.workerReview.findMany({
      include: {
        assignment: { include: { worker: { select: { id: true, name: true } } } },
      },
    }),
  ]);

  // Monthly activity (last 6 months)
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      key,
      label: d.toLocaleDateString("en-US", { month: "short" }),
      interviews: 0,
      registrations: 0,
    });
  }
  const monthMap = new Map(months.map((m) => [m.key, m]));
  for (const s of allSessions) {
    const key = s.createdAt.toISOString().slice(0, 7);
    if (monthMap.has(key)) monthMap.get(key).interviews += 1;
  }
  for (const u of usersWithCompleted) {
    const key = u.createdAt.toISOString().slice(0, 7);
    if (monthMap.has(key)) monthMap.get(key).registrations += 1;
  }

  // By interview type
  const typeCounts = new Map([
    ["Technical", 0],
    ["Behavioral", 0],
    ["HR", 0],
    ["General", 0],
  ]);
  for (const s of allSessions) {
    typeCounts.set(s.interviewType, (typeCounts.get(s.interviewType) || 0) + 1);
  }
  const byType = [...typeCounts.entries()].map(([type, count]) => ({ type, count }));

  // Score distribution across users with completed sessions
  const ranges = [
    { range: "0–49", min: 0, max: 49, users: 0 },
    { range: "50–59", min: 50, max: 59, users: 0 },
    { range: "60–69", min: 60, max: 69, users: 0 },
    { range: "70–79", min: 70, max: 79, users: 0 },
    { range: "80–89", min: 80, max: 89, users: 0 },
    { range: "90–100", min: 90, max: 100, users: 0 },
  ];
  for (const u of usersWithCompleted) {
    if (!u.sessions.length) continue;
    const avg = Math.round(u.sessions.reduce((acc, s) => acc + (s.overallScore ?? 0), 0) / u.sessions.length);
    const bucket = ranges.find((r) => avg >= r.min && avg <= r.max);
    if (bucket) bucket.users += 1;
  }

  // Top roles
  const roleStats = new Map();
  for (const s of allSessions) {
    const title = s.jobRole.title;
    if (!roleStats.has(title)) roleStats.set(title, { role: title, sessions: 0, scores: [] });
    const entry = roleStats.get(title);
    entry.sessions += 1;
    if (s.status === "COMPLETED" && s.overallScore != null) entry.scores.push(s.overallScore);
  }
  const topRoles = [...roleStats.values()]
    .map((r) => ({
      role: r.role,
      sessions: r.sessions,
      avgScore: r.scores.length ? Math.round(r.scores.reduce((a, b) => a + b, 0) / r.scores.length) : 0,
    }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 6);

  // Worker review activity
  const workerCounts = new Map();
  for (const wr of workerReviews) {
    const name = wr.assignment?.worker?.name || "Reviewer";
    workerCounts.set(name, (workerCounts.get(name) || 0) + 1);
  }
  const workerReviewActivity = [...workerCounts.entries()].map(([worker, reviews]) => ({ worker, reviews }));

  return NextResponse.json({
    summary: { totalUsers, totalWorkers, totalInterviews, activeUsers },
    activity: months.map(({ label, interviews, registrations }) => ({ label, interviews, registrations })),
    byType,
    scoreDistribution: ranges.map(({ range, users }) => ({ range, users })),
    topRoles,
    workerReviewActivity,
    recentRegistrations: recentUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      targetRole: u.profile?.targetJobRole || "Not set",
      joined: u.createdAt.toISOString().slice(0, 10),
    })),
    recentSessions: allSessions.slice(0, 5).map((s) => ({
      id: s.id,
      user: s.user.name,
      jobRole: s.jobRole.title,
      type: s.interviewType,
      date: s.createdAt.toISOString().slice(0, 10),
      score: s.overallScore != null ? Math.round(s.overallScore) : null,
      status: STATUS_TO_UI[s.status] || s.status,
      reviewer: s.workerAssignments[0]?.worker?.name || "—",
    })),
  });
}
