"use client";

import { Activity, MessagesSquare, UserCog, Users } from "lucide-react";
import { AsyncView, Card, EmptyState, PageHeader, PersonCell, ScoreText, SecondaryButton, StatCard, StatusBadge } from "@/components/common";
import { ChartCard, TrendAreaChart } from "@/components/charts";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { adminService } from "@/services/adminService";
import { formatDate, formatNumber } from "@/utils/format";

export default function AdminOverview() {
  const query = useServiceQuery(["admin", "overview"], adminService.getOverview);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Platform overview" description="Registrations, interviews and activity across InterviewPrep AI." />
      <AsyncView query={query}>
        {(data) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Registered users" value={formatNumber(data.summary.totalUsers)} icon={Users} tone="forest" />
              <StatCard label="Workers" value={data.summary.totalWorkers} icon={UserCog} tone="sage" />
              <StatCard label="Total interviews" value={formatNumber(data.summary.totalInterviews)} icon={MessagesSquare} tone="coral" />
              <StatCard label="Active users" value={formatNumber(data.summary.activeUsers)} hint="Last 30 days" icon={Activity} tone="peach" />
            </div>
            <ChartCard title="Platform activity" description="Interviews and new registrations per month" height="h-80">
              <TrendAreaChart data={data.activity} series={[{ key: "interviews", name: "Interviews" }, { key: "registrations", name: "Registrations" }]} />
            </ChartCard>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Recent registrations" bodyClassName="p-0" action={<SecondaryButton size="sm" variant="ghost" to="/admin/users">View all</SecondaryButton>}>
                {data.recentRegistrations.length === 0 ? (
                  <EmptyState title="No users registered yet" className="m-4 border-0 bg-transparent py-6" />
                ) : (
                  <ul className="divide-y">
                    {data.recentRegistrations.map((user) => (
                      <li key={user.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                        <PersonCell name={user.name} detail={user.targetRole} />
                        <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(user.joined)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title="Recent interview sessions" bodyClassName="p-0" action={<SecondaryButton size="sm" variant="ghost" to="/admin/sessions">View all</SecondaryButton>}>
                {data.recentSessions.length === 0 ? (
                  <EmptyState title="No interview sessions yet" className="m-4 border-0 bg-transparent py-6" />
                ) : (
                  <ul className="divide-y">
                    {data.recentSessions.map((session) => (
                      <li key={session.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{session.user}</p>
                          <p className="truncate text-xs text-muted-foreground">{session.jobRole} · {session.type}</p>
                        </div>
                        <div className="flex items-center gap-3"><StatusBadge status={session.status} className="hidden sm:inline-flex" /><ScoreText score={session.score} suffix="%" /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        )}
      </AsyncView>
    </>
  );
}
