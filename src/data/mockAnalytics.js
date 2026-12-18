// DEMO DATA ONLY — illustrative figures for charts and summary cards.

export const userAnalytics = {
  summary: { completed: 12, averageScore: 76, highestScore: 88, questionsPracticed: 94, practiceHours: 9.5, streakDays: 4 },
  scoreTrend: [
    { label: "Oct 2", score: 62 }, { label: "Oct 9", score: 71 }, { label: "Oct 17", score: 65 }, { label: "Oct 24", score: 79 },
    { label: "Nov 5", score: 74 }, { label: "Nov 11", score: 77 }, { label: "Nov 16", score: 83 }, { label: "Nov 21", score: 68 },
    { label: "Nov 29", score: 88 }, { label: "Dec 3", score: 72 }, { label: "Dec 6", score: 81 }, { label: "Dec 9", score: 86 },
  ],
  completion: [
    { label: "Sep", completed: 0, started: 1 }, { label: "Oct", completed: 4, started: 5 },
    { label: "Nov", completed: 5, started: 6 }, { label: "Dec", completed: 3, started: 3 },
  ],
  skills: [
    { skill: "Relevance", score: 85 }, { skill: "Technical accuracy", score: 72 }, { skill: "Clarity", score: 81 },
    { skill: "Completeness", score: 68 }, { skill: "Communication", score: 84 }, { skill: "Confidence", score: 77 },
  ],
  strengthsWeaknesses: [
    { area: "Behavioral stories", score: 86, kind: "strength" },
    { area: "HR questions", score: 84, kind: "strength" },
    { area: "JavaScript basics", score: 80, kind: "strength" },
    { area: "System design", score: 61, kind: "weakness" },
    { area: "Databases", score: 64, kind: "weakness" },
    { area: "Trade-off discussion", score: 58, kind: "weakness" },
  ],
  skillImprovement: [
    { skill: "Communication", from: 68, to: 84 },
    { skill: "Technical accuracy", from: 60, to: 72 },
    { skill: "Clarity", from: 70, to: 81 },
    { skill: "Completeness", from: 59, to: 68 },
  ],
};

export const adminAnalytics = {
  summary: { totalUsers: 1248, totalWorkers: 18, totalInterviews: 5632, activeUsers: 412 },
  activity: [
    { label: "Jul", interviews: 410, registrations: 96 }, { label: "Aug", interviews: 640, registrations: 148 },
    { label: "Sep", interviews: 880, registrations: 212 }, { label: "Oct", interviews: 1120, registrations: 256 },
    { label: "Nov", interviews: 1390, registrations: 298 }, { label: "Dec", interviews: 1192, registrations: 238 },
  ],
  byType: [
    { type: "Technical", count: 2870 }, { type: "Behavioral", count: 1240 }, { type: "HR", count: 960 }, { type: "General", count: 562 },
  ],
  scoreDistribution: [
    { range: "0–49", users: 62 }, { range: "50–59", users: 148 }, { range: "60–69", users: 301 },
    { range: "70–79", users: 398 }, { range: "80–89", users: 262 }, { range: "90–100", users: 77 },
  ],
  topRoles: [
    { role: "Frontend Developer", sessions: 1184, avgScore: 74 },
    { role: "Backend Developer", sessions: 962, avgScore: 71 },
    { role: "Data Analyst", sessions: 811, avgScore: 77 },
    { role: "Full Stack Developer", sessions: 706, avgScore: 72 },
    { role: "ML Engineer", sessions: 498, avgScore: 75 },
    { role: "Product Manager", sessions: 432, avgScore: 69 },
  ],
};

export const workerAnalytics = {
  summary: { assigned: 7, pending: 4, completed: 48, averageTurnaroundHours: 18 },
  weekly: [
    { label: "Mon", reviews: 3 }, { label: "Tue", reviews: 5 }, { label: "Wed", reviews: 2 },
    { label: "Thu", reviews: 6 }, { label: "Fri", reviews: 4 }, { label: "Sat", reviews: 1 }, { label: "Sun", reviews: 0 },
  ],
};
