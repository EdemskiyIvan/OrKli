import type { Metadata } from 'next';
import '@/styles/admin.css';

export const metadata: Metadata = { title: 'CMS — ОрКли', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="cms">{children}</div>;
}
