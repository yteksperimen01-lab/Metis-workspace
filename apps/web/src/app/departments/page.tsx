'use client';

import { Card, PageHeader } from '../../components/ui';
import { agentName, useMetisStore } from '../../lib/store';

export default function DepartmentsPage() {
  const { departments, agents, tasks } = useMetisStore();

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Executive, Marketing and Sales are live in the MVP; the rest of the org activates in later milestones"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {departments.map((dept) => {
          const members = agents.filter((a) => a.department === dept.key);
          const open = tasks.filter(
            (t) => t.department === dept.key && !['completed', 'failed', 'cancelled'].includes(t.status),
          );
          return (
            <Card key={dept.key} className={dept.enabled ? '' : 'opacity-55'}>
              <div className="flex items-start justify-between">
                <div className="font-medium">{dept.name}</div>
                <span className="text-xs text-[var(--ink-muted)]">
                  {dept.enabled ? 'active' : 'planned'}
                </span>
              </div>
              <div className="mt-1 text-xs text-[var(--ink-muted)]">
                Manager: {dept.enabled ? agentName(agents, dept.managerId) : dept.managerId.replace('agent-', '')}
              </div>
              {dept.enabled ? (
                <div className="mt-3 text-sm text-[var(--ink-secondary)]">
                  {members.length} agents · {open.length} open tasks
                </div>
              ) : (
                <div className="mt-3 text-sm text-[var(--ink-muted)]">Coming in a later milestone</div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
