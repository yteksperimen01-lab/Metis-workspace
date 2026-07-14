'use client';

import { FormEvent, useState } from 'react';
import { Card, PageHeader } from '../../components/ui';
import { useMetisStore } from '../../lib/store';

const WF_DOT: Record<string, string> = {
  active: 'var(--status-good)',
  draft: 'var(--ink-muted)',
  paused: 'var(--status-warning)',
  archived: 'var(--ink-muted)',
};

const SCHEDULES: Array<{ label: string; cron: string | null }> = [
  { label: 'Manual', cron: null },
  { label: 'Hourly', cron: '0 * * * *' },
  { label: 'Daily 09:00', cron: '0 9 * * *' },
  { label: 'Every Monday 09:00', cron: '0 9 * * 1' },
  { label: 'Monthly (1st, 09:00)', cron: '0 9 1 * *' },
];

function CreateWorkflowModal({ onClose }: { onClose: () => void }) {
  const { departments, addWorkflow } = useMetisStore();
  const enabled = departments.filter((d) => d.enabled);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState<string>(enabled[0]?.key ?? 'marketing');
  const [schedule, setSchedule] = useState('Manual');
  const [humanGate, setHumanGate] = useState(true);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addWorkflow({
      name: name.trim(),
      description: description.trim(),
      department,
      schedule: SCHEDULES.find((s) => s.label === schedule)?.cron ?? null,
      humanGate,
    });
    onClose();
  }

  const fieldClass =
    'w-full rounded-md border border-[var(--hairline)] bg-[var(--page)] px-3 py-1.5 text-sm focus:outline focus:outline-2 focus:outline-[var(--brand)]';

  return (
    <div
      className="fixed inset-0 z-20 grid place-items-center bg-[rgba(4,27,22,0.5)] p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-workflow-title"
        className="w-full max-w-md rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="create-workflow-title" className="text-base font-semibold">
          Create workflow
        </h3>
        <p className="mb-4 mt-0.5 text-xs text-[var(--ink-secondary)]">
          Define a pipeline your agents run on a schedule or on demand.
        </p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="wf-name" className="mb-1 block text-xs font-medium">
              Name
            </label>
            <input
              id="wf-name"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekly SEO report"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="wf-desc" className="mb-1 block text-xs font-medium">
              What should it do?
            </label>
            <textarea
              id="wf-desc"
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the outcome, e.g. research keywords, draft a report, send it for approval"
              className={`${fieldClass} min-h-14 resize-y`}
            />
          </div>
          <div>
            <label htmlFor="wf-dept" className="mb-1 block text-xs font-medium">
              Department
            </label>
            <select
              id="wf-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className={fieldClass}
            >
              {enabled.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wf-sched" className="mb-1 block text-xs font-medium">
              Schedule
            </label>
            <select
              id="wf-sched"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className={fieldClass}
            >
              {SCHEDULES.map((s) => (
                <option key={s.label}>{s.label}</option>
              ))}
            </select>
          </div>
          <label className="flex items-start gap-2 text-xs text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={humanGate}
              onChange={(e) => setHumanGate(e.target.checked)}
              className="mt-0.5 accent-[var(--brand)]"
            />
            Require human approval before results leave the system (recommended)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[var(--hairline)] px-3 py-1.5 text-xs hover:bg-[var(--tint)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[var(--brand)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--brand-strong)]"
            >
              Create workflow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkflowsPage() {
  const { workflows, departments } = useMetisStore();
  const [creating, setCreating] = useState(false);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <PageHeader
          title="Workflows"
          subtitle="Pipelines run planner → decomposer → scheduler → executor → reviewer → approval → reporter"
        />
        <button
          onClick={() => setCreating(true)}
          className="mb-6 rounded-md bg-[var(--accent)] px-4 py-1.5 text-sm font-semibold text-[#06231d] hover:brightness-95"
        >
          + Create workflow
        </button>
      </div>

      {creating ? <CreateWorkflowModal onClose={() => setCreating(false)} /> : null}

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
