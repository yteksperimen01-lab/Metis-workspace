'use client';

import Link from 'next/link';
import { BarList, Card, PreviewBox, StatTile, StatusBadge } from '../components/ui';
import { agentName, useMetisStore } from '../lib/store';

export default function OverviewPage() {
  const { agents, tasks, approvals, departments, decideApproval } = useMetisStore();
  const pending = approvals.filter((a) => a.status === 'pending');
  const active = tasks.filter((t) =>
    ['planning', 'assigned', 'executing', 'reviewing'].includes(t.status),
  );
  const completed = tasks.filter((t) => t.status === 'completed');
  const enabledDepts = departments.filter((d) => d.enabled);

  const byDepartment = enabledDepts.map((d) => ({
    label: d.name,
    value: tasks.filter((t) => t.department === d.key).length,
  }));

  return (
    <div>
      <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#076653] to-[#0c342c] p-6 text-[#fffdee]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(227,239,38,0.28),transparent_65%)]"
        />
        <div className="text-lg font-semibold tracking-tight">Good morning, Rebimani 👋</div>
        <p className="mt-1 max-w-xl text-sm text-[#fffdee]/75">
          Your AI workforce ran {tasks.length} tasks today across {enabledDepts.length} departments.
          {pending.length > 0
            ? ` ${pending.length} need${pending.length === 1 ? 's' : ''} your approval below.`
            : ' Nothing needs your attention right now.'}
        </p>
        <div className="relative mt-4 flex flex-wrap gap-6">
          {[
            [String(agents.length), 'agents on duty', false],
            [String(active.length), 'tasks in flight', false],
            [String(pending.length), 'awaiting approval', true],
            [String(completed.length), 'completed', false],
          ].map(([n, label, accent]) => (
            <div key={label as string}>
              <div
                className={`text-2xl font-semibold tabular-nums ${accent ? 'text-[var(--accent)]' : ''}`}
              >
                {n}
              </div>
              <div className="text-xs text-[#fffdee]/70">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Agents" value={String(agents.length)} hint={`${enabledDepts.length} departments active`} />
        <StatTile label="Active tasks" value={String(active.length)} hint={`${completed.length} completed`} />
        <StatTile label="Pending approvals" value={String(pending.length)} hint="waiting on you" />
        <StatTile label="Workflows" value="2 active" hint="1 draft" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-medium">Needs your approval</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">Nothing waiting — your agents are unblocked.</p>
          ) : (
            <ul className="space-y-3">
              {pending.map((a) => {
                const task = tasks.find((t) => t.id === a.taskId);
                return (
                  <li key={a.id} className="rounded-md border border-[var(--hairline)] p-3">
                    <div className="text-sm font-medium">{task?.title ?? a.taskId}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      {a.reason} · requested by {agentName(agents, a.requestedBy)}
                    </div>
                    {task?.result ? <PreviewBox content={task.result} /> : null}
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => decideApproval(a.id, true)}
                        className="rounded-md bg-[var(--brand)] px-3 py-1 text-xs font-medium text-white hover:bg-[var(--brand-strong)]"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => decideApproval(a.id, false)}
                        className="rounded-md border border-[var(--hairline)] px-3 py-1 text-xs hover:bg-[var(--tint)]"
                      >
                        Request rework
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-medium">Tasks by department</h2>
          <BarList data={byDepartment} />
          <h2 className="mb-3 mt-6 text-sm font-medium">Recent tasks</h2>
          <ul className="space-y-2">
            {tasks.slice(0, 4).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{t.title}</span>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
          <Link href="/tasks" className="mt-3 inline-block text-xs text-[var(--brand)] hover:underline">
            All tasks →
          </Link>
        </Card>
      </div>
    </div>
  );
}
