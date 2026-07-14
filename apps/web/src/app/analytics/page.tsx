'use client';

import { TASK_STATUSES } from '@metis/shared';
import { BarList, Card, PageHeader, StatTile } from '../../components/ui';
import { useMetisStore } from '../../lib/store';

export default function AnalyticsPage() {
  const { tasks, agents, departments } = useMetisStore();

  const byStatus = TASK_STATUSES.map((status) => ({
    label: status.replace('_', ' '),
    value: tasks.filter((t) => t.status === status).length,
  })).filter((d) => d.value > 0);

  const byAgent = agents
    .map((a) => ({
      label: a.name,
      value: tasks.filter((t) => t.assigneeId === a.id).length,
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  const completed = tasks.filter((t) => t.status === 'completed').length;
  const failed = tasks.filter((t) => t.status === 'failed').length;
  const doneRatio = completed + failed === 0 ? 0 : Math.round((completed / (completed + failed)) * 100);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Workforce throughput and quality (mock data in the alpha)" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Tasks this week" value={String(tasks.length)} />
        <StatTile label="Success rate" value={`${doneRatio}%`} hint="completed vs failed" />
        <StatTile label="Active departments" value={String(departments.filter((d) => d.enabled).length)} />
        <StatTile label="Simulated LLM spend" value="$0.00" hint="no provider keys configured" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-medium">Tasks by status</h2>
          <BarList data={byStatus} />
        </Card>
        <Card>
          <h2 className="mb-3 text-sm font-medium">Workload by agent</h2>
          <BarList data={byAgent} />
        </Card>
      </div>
    </div>
  );
}
