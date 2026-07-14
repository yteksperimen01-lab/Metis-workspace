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
    <aside className="min-h-screen w-56 shrink-0 bg-gradient-to-b from-[#041b16] to-[#0c342c] px-3 py-5">
      <div className="px-3 pb-6">
        <div className="flex items-center gap-2.5 text-lg font-semibold tracking-wide text-[#fffdee]">
          <span
            aria-hidden
            className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[#9fc93a] text-xs font-extrabold text-[#06231d]"
          >
            M
          </span>
          METIS
        </div>
        <div className="pl-[34px] text-[10px] uppercase tracking-widest text-[#7fa094]">
          AI Workforce OS
        </div>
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
                  ? 'bg-[var(--sidebar-raise)] font-medium text-[var(--accent)]'
                  : 'text-[#b9d2c8] hover:bg-[var(--sidebar-raise)] hover:text-[#fffdee]'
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
