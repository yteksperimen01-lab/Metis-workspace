'use client';

import { LLM_PROVIDERS } from '@metis/shared';
import { Card, PageHeader } from '../../components/ui';
import { useMetisStore } from '../../lib/store';

export default function SettingsPage() {
  const { tools } = useMetisStore();

  return (
    <div>
      <PageHeader title="Settings" subtitle="Workspace configuration — secure by default" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-sm font-medium">LLM providers</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Keys are set via environment variables and never leave the server.
          </p>
          <ul className="mt-3 space-y-2">
            {LLM_PROVIDERS.map((p) => (
              <li key={p} className="flex items-center justify-between text-sm">
                <span className="capitalize">{p}</span>
                <span className="text-xs text-[var(--ink-muted)]">not configured</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="text-sm font-medium">Tool integrations</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Agents only see tools they were explicitly granted, and each tool checks the
            agent&apos;s permission before running.
          </p>
          <ul className="mt-3 space-y-2">
            {tools.map((t) => (
              <li key={t.name} className="flex items-center justify-between text-sm">
                <div>
                  <span>{t.label}</span>
                  <span className="ml-2 text-xs text-[var(--ink-muted)]">{t.description}</span>
                </div>
                <span className="text-xs text-[var(--ink-muted)]">
                  {t.sideEffects ? 'approval-gated' : 'read-only'}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="text-sm font-medium">Human approval</h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Agents whose output leaves the system (email, social posts, calendar invites) always
            park at a human approval gate. This is enforced in the orchestrator and cannot be
            disabled per-agent in the alpha.
          </p>
        </Card>

        <Card>
          <h2 className="text-sm font-medium">Workspace</h2>
          <dl className="mt-2 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-secondary)]">Workspace ID</dt>
              <dd className="tabular-nums">default</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-secondary)]">Owner</dt>
              <dd>Rebimani Rujaku</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-secondary)]">Version</dt>
              <dd className="tabular-nums">1.0.0-alpha</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
