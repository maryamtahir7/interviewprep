"use client";

import { CheckCircle2, Clock3, Hourglass, ListChecks } from "lucide-react";
import { AsyncView, Card, EmptyState, PageHeader, PrimaryButton, SecondaryButton, StatCard, StatusBadge } from "@/components/common";
import { ChartCard, GroupedBarChart } from "@/components/charts";
import { useAuth } from "@/context/AuthContext";
import { useServiceQuery } from "@/hooks/useServiceQuery";
import { workerService } from "@/services/workerService";
import { formatDate } from "@/utils/format";

export default function WorkerOverview() {
  const { user } = useAuth();
  const query = useServiceQuery(["worker", "overview"], workerService.getOverview);
  return (
    <>
      <PageHeader eyebrow="Overview" title={`Hello, ${user.name.split(" ")[0]}`} description="Here's your review workload."
        actions={<PrimaryButton to="/worker/evaluations">Start reviewing</PrimaryButton>} />
      <AsyncView query={query}>
        {(data) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Assigned sessions" value={data.summary.assigned} icon={ListChecks} tone="forest" />
              <StatCard label="Pending reviews" value={data.summary.pending} icon={Hourglass} tone="coral" />
              <StatCard label="Completed reviews" value={data.summary.completed} icon={CheckCircle2} tone="sage" />
              <StatCard label="Avg. turnaround" value={data.summary.averageTurnaroundHours ? `${data.summary.averageTurnaroundHours}h` : "—"} icon={Clock3} tone="peach" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard title="Reviews this week">
                <GroupedBarChart data={data.weekly} series={[{ key: "reviews", name: "Reviews" }]} />
              </ChartCard>
              <Card title="Recent activity">
                {data.activity.length === 0 ? (
                  <EmptyState title="No review activity yet" description="Completed answer reviews will appear here." className="border-0 bg-transparent py-6" />
                ) : (
                  <ol className="space-y-4">
                    {data.activity.map((item) => (
                      <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                        <span className="mt-1.5 size-2 rounded-full bg-coral" aria-hidden="true" />
                        <div>
                          <p className="text-sm text-foreground">{item.text}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(item.when)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            </div>
            <Card title="Next up" bodyClassName="p-0" action={<SecondaryButton size="sm" variant="ghost" to="/worker/sessions">All sessions</SecondaryButton>}>
              {data.nextUp.length === 0 ? (
                <EmptyState title="No pending sessions" description="You have no pending review assignments." className="m-4 border-0 bg-transparent py-6" />
              ) : (
                <ul className="divide-y">
                  {data.nextUp.map((s) => (
                    <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{s.user}</p>
                        <p className="truncate text-xs text-muted-foreground">{s.jobRole} · {s.type} · assigned {formatDate(s.assignedOn)}</p>
                      </div>
                      <StatusBadge status={s.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )}
      </AsyncView>
    </>
  );
}
