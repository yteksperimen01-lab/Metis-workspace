'use client';

import { Card, PageHeader } from '../../components/ui';
import { agentName, useMetisStore } from '../../lib/store';

const LEVEL_DOT: Record<string, string> = {
  info: 'var(--series-1)',
  warn: 'var(--status-warning)',
  error: 'var(--status-critical)',
};

export default function LogsPage() {
  const { logs, agents } = useMetisStore();

  return (
    <div>
      <PageHeader
        title="Logs"
        subtitle="Agent activity stream — OpenTelemetry export lands with the observability milestone"
      />
      <Card className="p-0">
        <ul>
          {logs.map((log) => (
            <li
              key={log.id}
              className="flex items-baseline gap-3 border-b border-[var(--hairline)] px-4 py-2.5 text-sm last:border-0"
            >
              <span className="w-16 shrink-0 tabular-nums text-xs text-[var(--ink-muted)]">{log.at}</span>
              <span className="inline-flex w-4 shrink-0 items-center" aria-label={log.level}>
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: LEVEL_DOT[log.level] }}
                />
              </span>
              <span className="w-44 shrink-0 truncate text-[var(--ink-secondary)]">
                {agentName(agents, log.agentId)}
              </span>
              <span>{log.message}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
