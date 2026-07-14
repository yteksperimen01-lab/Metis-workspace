import type { Metadata } from 'next';
import { Sidebar } from '../components/Sidebar';
import './globals.css';

export const metadata: Metadata = {
  title: 'METIS — AI Workforce OS',
  description: 'Hierarchical multi-agent platform dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex">
          <Sidebar />
          <main className="min-h-screen flex-1 px-8 py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
