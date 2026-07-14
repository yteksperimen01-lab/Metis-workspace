'use client';

import { Card, PageHeader } from '../../components/ui';
import { useMetisStore } from '../../lib/store';

const WF_DOT: Record<string, string> = {
  active: 'var(--status-good)',
  draft: 'var(--ink-muted)',
  paused: 'var(--status-warning)',
  archived: 'var(--ink-muted)',
};

export default function WorkflowsPage() {
  const { workflows, departments } = useMetisStore();

  return (
    <div>
      <PageHeader
        title="Workflows"
        subtitle="Pipelines run planner → decomposer → scheduler → executor → reviewer → approval → reporter"
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {workflows.map((wf) => (
          <Card key={wf.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium">{wf.name}</div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {departments.find((d) => d.key === wf.department)?.name ?? 'Cross-department'}
                  {wf.schedule ? ` · cron ${wf.schedule}` : ' · manual'}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: WF_DOT[wf.status] }}
                />
                {wf.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">{wf.description}</p>
            <ol className="mt-4 flex flex-wrap items-center gap-1 text-xs">
              {wf.steps.map((step, i) => (
                <li key={step.stage} className="flex items-center gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      step.humanGate
                        ? 'border border-[var(--status-warning)] text-[var(--ink-secondary)]'
                        : 'bg-[var(--tint)] text-[var(--ink-secondary)]'
                    }`}
                    title={step.humanGate ? 'Human approval gate' : undefined}
                  >
                    {step.stage}
                    {step.humanGate ? ' 🔒' : ''}
                  </span>
                  {i < wf.steps.length - 1 ? <span className="text-[var(--ink-muted)]">→</span> : null}
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>
    </div>
  );
}
