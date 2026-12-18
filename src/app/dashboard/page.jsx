"use client";

import Link from "next/link";
import { ArrowRight, Award, ClipboardList, Gauge, History, ListChecks, Sparkles, Trophy } from "lucide-react";
import { AsyncView, Card, EmptyState, PageHeader, PrimaryButton, ScoreText, SecondaryButton, StatCard, StatusBadge } from "@/components/common";
import { ChartCard, TrendLineChart } from "@/components/charts";
import { useAuth } from "@/context/AuthContext";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { analyticsService } from "@/services/analyticsService";
import { formatDate } from "@/utils/format";

const quickActions = [
  { to: "/dashboard/prepare", icon: ClipboardList, title: "Start a mock interview", text: "Set the type, role and difficulty." },
  { to: "/dashboard/questions", icon: Sparkles, title: "Generate questions", text: "Build a list to study from." },
  { to: "/dashboard/history", icon: History, title: "Review past sessions", text: "Re-read answers and feedback." },
];

export default function UserOverview() {
  const { user } = useAuth();
  const query = useServiceQuery(["user", "overview"], analyticsService.getUserOverview);

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={`Keep building towards your ${user.targetRole || "target"} interviews. Here's where you stand.`}
        actions={<PrimaryButton to="/dashboard/prepare">New interview <ArrowRight /></PrimaryButton>}
      />
      <AsyncView query={query}>
        {(data) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Interviews completed" value={data.summary.completed} hint="Since you joined" icon={ListChecks} tone="forest" />
              <StatCard label="Average score" value={data.summary.completed ? `${data.summary.averageScore}%` : "—"} hint="Across completed sessions" icon={Gauge} tone="sage" />
              <StatCard label="Highest score" value={data.summary.completed ? `${data.summary.highestScore}%` : "—"} hint="Your personal best" icon={Trophy} tone="coral" />
              <StatCard label="Questions practiced" value={data.summary.questionsPracticed} hint={`${data.summary.practiceHours} hours of practice`} icon={Award} tone="peach" />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <ChartCard title="Performance trend" description="Score for each completed interview">
                {data.scoreTrend.length > 0 ? (
                  <TrendLineChart data={data.scoreTrend} series={[{ key: "score", name: "Score" }]} domain={[0, 100]} />
                ) : (
                  <EmptyState
                    title="No completed interviews yet"
                    description="Complete your first mock interview to see your score trend here."
                    action={<PrimaryButton size="sm" to="/dashboard/prepare">Start interview</PrimaryButton>}
                    className="h-full border-0 bg-transparent py-6"
                  />
                )}
              </ChartCard>
              <Card title="Strengths & next steps" description={data.skillImprovement.length ? "Earlier sessions vs. latest sessions" : "Guidance based on your practice"}>
                {data.skillImprovement.length > 0 ? (
                  <ul className="space-y-5">
                    {data.skillImprovement.map((item) => {
                      const delta = item.to - item.from;
                      return (
                        <li key={item.skill}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium text-foreground">{item.skill}</span>
                            <span className="font-semibold text-deep-sage dark:text-sage">{delta >= 0 ? `+${delta}` : delta} pts</span>
                          </div>
                          <div className="relative mt-2 h-2 rounded-full bg-muted">
                            <div className="absolute inset-y-0 left-0 rounded-full bg-forest dark:bg-sage" style={{ width: `${item.to}%` }} />
                            <div className="absolute inset-y-0 left-0 rounded-full bg-terracotta" style={{ width: `${item.from}%` }} />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">{item.from}% → {item.to}%</p>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="space-y-4">
                    {data.topSkill && (
                      <div className="rounded-xl bg-secondary p-3 text-sm">
                        <p className="font-semibold text-foreground">Strongest area: {data.topSkill.skill} ({data.topSkill.score}%)</p>
                        {data.weakestSkill && (
                          <p className="mt-1 text-xs text-muted-foreground">Needs focus: {data.weakestSkill.skill} ({data.weakestSkill.score}%)</p>
                        )}
                      </div>
                    )}
                    <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                      {(data.recommendedNextSteps || []).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <Card title="Recent interview sessions" bodyClassName="p-0" action={<SecondaryButton to="/dashboard/history" size="sm" variant="ghost">View all</SecondaryButton>}>
                {data.recentSessions.length === 0 ? (
                  <EmptyState
                    title="No sessions yet"
                    description="Configure a mock interview to get started."
                    action={<PrimaryButton size="sm" to="/dashboard/prepare">Prepare for Interview</PrimaryButton>}
                    className="m-4 border-0 bg-transparent py-6"
                  />
                ) : (
                  <ul className="divide-y">
                    {data.recentSessions.map((session) => (
                      <li key={session.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{session.jobRole} · {session.type}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(session.date)} · {session.difficulty} · {session.questions} questions</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={session.status} className="hidden sm:inline-flex" />
                          {session.status === "Completed" ? (
                            <Link href={`/dashboard/results/${session.id}`} className="rounded-lg px-2 py-1 text-sm hover:bg-secondary" aria-label={`View results for ${session.jobRole} on ${formatDate(session.date)}`}>
                              <ScoreText score={session.score} suffix="%" />
                            </Link>
                          ) : (
                            <PrimaryButton size="sm" to={`/dashboard/interview/${session.id}`}>Resume</PrimaryButton>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title="Quick actions">
                <ul className="space-y-3">
                  {quickActions.map(({ to, icon: Icon, title, text }) => (
                    <li key={to}>
                      <Link href={to} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3 transition-colors hover:border-primary/40 hover:bg-secondary">
                        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-foreground">{title}</span>
                          <span className="block truncate text-xs text-muted-foreground">{text}</span>
                        </span>
                        <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        )}
      </AsyncView>
    </>
  );
}
