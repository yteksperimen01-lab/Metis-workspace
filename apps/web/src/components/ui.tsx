'use client';

import { ReactNode } from 'react';
import { TaskStatus } from '@metis/shared';

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-[var(--ink-secondary)]">{subtitle}</p> : null}
    </header>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] p-4 shadow-[0_1px_2px_rgba(6,35,29,0.05),0_4px_14px_rgba(6,35,29,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <div className="text-sm text-[var(--ink-secondary)]">{label}</div>
      <div className="mt-1 text-3xl font-semibold">{value}</div>
      {hint ? <div className="mt-1 text-xs text-[var(--ink-muted)]">{hint}</div> : null}
    </Card>
  );
}

/**
 * Status badge: colored dot + text label, so state is never color-alone.
 * Semantic states use the reserved status palette; pipeline states stay
 * informational (series blue / neutral ink).
 */
const STATUS_DOT: Record<TaskStatus, string> = {
  created: 'var(--ink-muted)',
  planning: 'var(--series-1)',
  assigned: 'var(--series-1)',
  executing: 'var(--series-1)',
  reviewing: 'var(--series-1)',
  waiting_approval: 'var(--status-warning)',
  completed: 'var(--status-good)',
  failed: 'var(--status-critical)',
  cancelled: 'var(--ink-muted)',
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] px-2 py-0.5 text-xs text-[var(--ink-secondary)]">
      <span
        aria-hidden
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: STATUS_DOT[status] }}
      />
      {status.replace('_', ' ')}
    </span>
  );
}

/**
 * Preview box: shows an agent's output (draft email, social posts, ...)
 * so a human can inspect exactly what they are approving.
 */
export function PreviewBox({ content, label = 'Preview output' }: { content: string; label?: string }) {
  return (
    <div className="mt-2 rounded-md border border-[var(--hairline)] bg-[var(--page)]">
      <div className="border-b border-[var(--hairline)] px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </div>
      <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap px-3 py-2 font-sans text-xs leading-relaxed text-[var(--ink-secondary)]">
        {content}
      </pre>
    </div>
  );
}

/**
 * Single-series horizontal bar list (magnitude comparison). One hue, thin
 * marks, rounded data-end, direct value labels in ink — no legend needed.
 */
export function BarList({
  data,
  color = 'var(--series-1)',
}: {
  data: Array<{ label: string; value: number; color?: string }>;
  color?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.map((d) => (
        <div key={d.label} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
          <span className="truncate text-[var(--ink-secondary)]">{d.label}</span>
          <div className="h-3 rounded-sm bg-[var(--tint)]" role="img" aria-label={`${d.label}: ${d.value}`}>
            <div
              className="h-3 rounded-sm"
              style={{ width: `${(d.value / max) * 100}%`, backgroundColor: d.color ?? color }}
            />
          </div>
          <span className="text-right tabular-nums text-[var(--ink-primary)]">{d.value}</span>
        </div>
      ))}
    </div>
  );
}
