'use client';

import { MEMORY_SCOPES } from '@metis/shared';
import { Card, PageHeader } from '../../components/ui';

const SCOPE_BLURB: Record<string, string> = {
  company: 'Facts about the company: brand voice, products, positioning',
  workspace: 'Tenant-wide context shared by every department',
  department: 'Departmental knowledge: playbooks, past campaigns, pipelines',
  project: 'Context scoped to a single project or initiative',
  task: 'Working notes attached to an individual task',
  user: 'Preferences and context of individual humans',
  knowledge: 'Curated knowledge base with semantic (pgvector) retrieval',
  conversation: 'Chat history between humans and agents',
  long_term: 'Durable memories that survive across sessions',
  short_term: 'Scratch memory with TTL, cleared automatically',
};

export default function MemoryPage() {
  return (
    <div>
      <PageHeader
        title="Memory"
        subtitle="Layered memory system — every agent reads and writes only the scopes it was granted"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MEMORY_SCOPES.map((scope) => (
          <Card key={scope}>
            <div className="font-medium">{scope.replace('_', ' ')}</div>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{SCOPE_BLURB[scope]}</p>
            <div className="mt-3 text-xs text-[var(--ink-muted)]">0 entries · pgvector index pending</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
