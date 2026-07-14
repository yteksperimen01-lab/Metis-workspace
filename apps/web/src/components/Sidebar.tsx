'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/agents', label: 'Agents' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/workflows', label: 'Workflows' },
  { href: '/departments', label: 'Departments' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/memory', label: 'Memory' },
  { href: '/logs', label: 'Logs' },
  { href: '/billing', label: 'Billing' },
  { href: '/settings', label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-56 shrink-0 border-r border-[var(--hairline)] bg-[var(--surface-1)] min-h-screen px-3 py-5">
      <div className="px-3 pb-6">
        <div className="text-lg font-semibold tracking-tight">METIS</div>
        <div className="text-xs text-[var(--ink-muted)]">AI Workforce OS · alpha</div>
      </div>
      <nav className="space-y-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-1.5 text-sm ${
                active
                  ? 'bg-[#eef4fc] font-medium text-[#184f95]'
                  : 'text-[var(--ink-secondary)] hover:bg-[#f3f3f0]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
