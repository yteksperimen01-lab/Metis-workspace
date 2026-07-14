'use client';

import { Card, PageHeader, StatTile } from '../../components/ui';

export default function BillingPage() {
  return (
    <div>
      <PageHeader
        title="Billing"
        subtitle="Usage-based billing per workspace — metering activates with real LLM providers"
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Current period" value="$0.00" hint="Jul 1 – Jul 14, 2026" />
        <StatTile label="LLM tokens" value="0" hint="all providers simulated" />
        <StatTile label="Tool invocations" value="0" hint="integrations not yet connected" />
        <StatTile label="Plan" value="Alpha" hint="unlimited during preview" />
      </div>
      <Card className="mt-6">
        <h2 className="text-sm font-medium">How METIS bills</h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Each workspace is metered independently (multi-tenant). Costs roll up from LLM token
          usage per agent, tool invocations, and workflow runs — so you can see exactly which
          department and which agent spent what. Detailed cost breakdowns appear here once a
          provider API key is configured.
        </p>
      </Card>
    </div>
  );
}
