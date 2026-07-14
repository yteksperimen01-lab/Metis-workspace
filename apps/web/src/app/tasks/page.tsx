'use client';

import { Card, PageHeader, StatusBadge } from '../../components/ui';
import { agentName, useMetisStore } from '../../lib/store';

export default function TasksPage() {
  const { tasks, agents, departments } = useMetisStore();

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Every task moves through the state machine: created → planning → assigned → executing → reviewing → approval → completed"
      />
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--hairline)] text-left text-xs text-[var(--ink-muted)]">
              <th className="px-4 py-2.5 font-medium">Task</th>
              <th className="px-4 py-2.5 font-medium">Department</th>
              <th className="px-4 py-2.5 font-medium">Assignee</th>
              <th className="px-4 py-2.5 font-medium">Priority</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className="border-b border-[var(--hairline)] last:border-0">
                <td className="px-4 py-2.5">{t.title}</td>
                <td className="px-4 py-2.5 text-[var(--ink-secondary)]">
                  {departments.find((d) => d.key === t.department)?.name ?? '—'}
                </td>
                <td className="px-4 py-2.5 text-[var(--ink-secondary)]">
                  {agentName(agents, t.assigneeId)}
                </td>
                <td className="px-4 py-2.5 text-[var(--ink-secondary)]">{t.priority}</td>
                <td className="px-4 py-2.5">
                  <StatusBadge status={t.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
