import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { logout } from '../actions';

export const dynamic = 'force-dynamic';

const NAV: [string, string][] = [
  ['', 'Обзор'],
  ['leads', 'Заявки'],
  ['services', 'Услуги'],
  ['doctors', 'Врачи'],
  ['prices', 'Цены'],
  ['promos', 'Акции'],
  ['articles', 'Блог'],
  ['documents', 'Документы'],
  ['home', 'Главная страница'],
  ['about', 'О клинике'],
  ['pages', 'SEO страниц'],
  ['seo', 'SEO-проверка'],
  ['settings', 'Настройки'],
];

export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const role = await requireAuth('leads');
  const nav = role === 'admin' ? NAV : NAV.filter(([k]) => k === 'leads');
  return (
    <div className="cms-shell">
      <aside className="cms-side">
        <Link href={role === 'admin' ? '/admin/' : '/admin/leads/'} className="cms-brand">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/logo.png" alt="" height={44} /><span>ОрКли · CMS</span></Link>
        <nav>{nav.map(([k, l]) => <Link key={k} href={`/admin/${k ? k + '/' : ''}`}>{l}</Link>)}</nav>
        <div className="cms-side-foot">
          <a href="/" target="_blank" rel="noreferrer">Открыть сайт ↗</a>
          <form action={logout}><button className="cms-link">Выйти</button></form>
        </div>
      </aside>
      <div className="cms-main">{children}</div>
    </div>
  );
}
