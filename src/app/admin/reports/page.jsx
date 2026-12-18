"use client";

import { Activity, MessagesSquare, UserCog, Users } from "lucide-react";
import { AsyncView, Card, EmptyState, PageHeader, ScoreText, StatCard } from "@/components/common";
import { CategoryBarChart, ChartCard, GroupedBarChart, TrendLineChart } from "@/components/charts";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { analyticsService } from "@/services/analyticsService";
import { formatNumber } from "@/utils/format";

export default function ReportsPage() {
  const query = useServiceQuery(["admin", "analytics"], analyticsService.getAdminAnalytics);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Reports & Analytics" description="Usage and performance across the whole platform." />
      <AsyncView query={query}>
        {(data) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Registered users" value={formatNumber(data.summary.totalUsers)} icon={Users} tone="forest" />
              <StatCard label="Workers" value={data.summary.totalWorkers} icon={UserCog} tone="sage" />
              <StatCard label="Total interviews" value={formatNumber(data.summary.totalInterviews)} icon={MessagesSquare} tone="coral" />
              <StatCard label="Active users" value={formatNumber(data.summary.activeUsers)} icon={Activity} tone="peach" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard title="Monthly growth" description="Interviews and registrations">
                <TrendLineChart data={data.activity} domain={[0, "auto"]} series={[{ key: "interviews", name: "Interviews" }, { key: "registrations", name: "Registrations" }]} />
              </ChartCard>
              <ChartCard title="Interviews by type">
                <CategoryBarChart data={data.byType} labelKey="type" valueKey="count" name="Interviews" domain={[0, "auto"]} yWidth={90} />
              </ChartCard>
              <ChartCard title="Score distribution" description="Users by average score range">
                <GroupedBarChart data={data.scoreDistribution} xKey="range" series={[{ key: "users", name: "Users" }]} />
              </ChartCard>
              <Card title="Most practised job roles" bodyClassName="p-0">
                {data.topRoles.length === 0 ? (
                  <EmptyState title="No session data yet" className="m-4 border-0 bg-transparent py-6" />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                          <th scope="col" className="px-5 py-3 font-semibold">Job role</th>
                          <th scope="col" className="px-5 py-3 font-semibold">Sessions</th>
                          <th scope="col" className="px-5 py-3 text-right font-semibold">Avg. score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.topRoles.map((row) => (
                          <tr key={row.role} className="border-b last:border-0">
                            <td className="px-5 py-3 font-medium text-foreground">{row.role}</td>
                            <td className="px-5 py-3 tabular-nums text-foreground">{formatNumber(row.sessions)}</td>
                            <td className="px-5 py-3 text-right"><ScoreText score={row.avgScore} suffix="%" /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
            {data.workerReviewActivity?.length > 0 && (
              <ChartCard title="Worker review activity" description="Completed answer reviews per reviewer">
                <CategoryBarChart data={data.workerReviewActivity} labelKey="worker" valueKey="reviews" name="Reviews" domain={[0, "auto"]} yWidth={140} />
              </ChartCard>
            )}
          </div>
        )}
      </AsyncView>
    </>
  );
}
