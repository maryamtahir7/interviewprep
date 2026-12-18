"use client";

import { Flame, Gauge, ListChecks, Trophy } from "lucide-react";
import { AsyncView, EmptyState, PageHeader, PrimaryButton, StatCard } from "@/components/common";
import { CategoryBarChart, ChartCard, GroupedBarChart, SkillRadarChart, TrendLineChart } from "@/components/charts";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { analyticsService } from "@/services/analyticsService";

export default function AnalyticsPage() {
  const query = useServiceQuery(["user", "analytics"], analyticsService.getUserAnalytics);
  return (
    <>
      <PageHeader eyebrow="Progress" title="Performance Analytics" description="See how your scores and skills are changing over time." />
      <AsyncView query={query}>
        {(data) => {
          const hasSessions = data.summary.completed > 0 || data.completion.length > 0;
          if (!hasSessions) {
            return (
              <EmptyState
                title="No analytics data yet"
                description="Complete your first mock interview to unlock score trends, skill breakdowns, and strengths analysis."
                action={<PrimaryButton to="/dashboard/prepare">Start your first interview</PrimaryButton>}
              />
            );
          }

          return (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Interviews completed" value={data.summary.completed} icon={ListChecks} tone="forest" />
                <StatCard label="Average score" value={`${data.summary.averageScore}%`} icon={Gauge} tone="sage" />
                <StatCard label="Highest score" value={`${data.summary.highestScore}%`} icon={Trophy} tone="coral" />
                <StatCard label="Practice streak" value={`${data.summary.streakDays} days`} icon={Flame} tone="peach" />
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <ChartCard title="Interview score trend" description="Score for each completed interview">
                  {data.scoreTrend.length ? (
                    <TrendLineChart data={data.scoreTrend} series={[{ key: "score", name: "Score" }]} domain={[0, 100]} />
                  ) : (
                    <EmptyState title="No completed interviews" description="Finish an interview to chart score trends." className="h-full border-0 bg-transparent" />
                  )}
                </ChartCard>
                <ChartCard title="Interview completion" description="Started vs. completed each month">
                  <GroupedBarChart data={data.completion} series={[{ key: "started", name: "Started" }, { key: "completed", name: "Completed" }]} />
                </ChartCard>
                <ChartCard title="Skill performance" description="Average score by evaluation criterion">
                  <SkillRadarChart data={data.skills} />
                </ChartCard>
                <ChartCard title="Strengths and weaknesses" description="Green areas are strengths, coral areas need practice">
                  {data.strengthsWeaknesses.length ? (
                    <CategoryBarChart data={data.strengthsWeaknesses} labelKey="area" valueKey="score" name="Score"
                      colorOf={(row) => (row.kind === "strength" ? "var(--chart-1)" : "var(--chart-2)")} />
                  ) : (
                    <EmptyState title="Not enough data" description="Complete interviews across roles or types to compare categories." className="h-full border-0 bg-transparent" />
                  )}
                </ChartCard>
              </div>
            </div>
          );
        }}
      </AsyncView>
    </>
  );
}
