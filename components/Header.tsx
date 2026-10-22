'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { A11yPanel } from './A11yPanel';

const NAV = [
  ['/', 'Главная'],
  ['/services/', 'Услуги'],
  ['/promo/', 'Акции'],
  ['/about/', 'О клинике'],
  ['/doctors/', 'Врачи'],
  ['/prices/', 'Цены'],
  ['/blog/', 'Блог'],
  ['/contacts/', 'Контакты'],
] as const;

export function Header({ phone }: { phone: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [a11y, setA11y] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  const tel = 'tel:' + phone.replace(/[^\d+]/g, '');
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="ОрКли — на главную">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/brand/logo.png" alt="Госпиталь ОрКли" width={855} height={1070} />
        </Link>
        <nav className="desktop-nav" aria-label="Главная навигация">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className={active(href) ? 'active' : undefined} aria-current={active(href) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <button className="a11y-toggle" type="button" onClick={() => setA11y(v => !v)} aria-expanded={a11y} aria-label="Версия для слабовидящих" title="Версия для слабовидящих">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
          </button>
          <a className="phone" href={tel} aria-label="Позвонить в клинику" data-goal="phone_click">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 15.3v3.3a2.2 2.2 0 0 1-2.4 2.2 18.5 18.5 0 0 1-8.1-2.9 18.1 18.1 0 0 1-5.6-5.6A18.5 18.5 0 0 1 2 4.2 2.2 2.2 0 0 1 4.2 1.8h3.3a2.2 2.2 0 0 1 2.2 1.9c.1 1 .4 1.9.7 2.8a2.2 2.2 0 0 1-.5 2.3L8.5 10.2a14.7 14.7 0 0 0 5.3 5.3l1.4-1.4a2.2 2.2 0 0 1 2.3-.5c.9.4 1.8.6 2.8.7a2.2 2.2 0 0 1 1.9 2.2Z" /></svg>
            <span>{phone}</span>
          </a>
          <button className="button button-small js-appointment" type="button">Записаться</button>
          <button className={`menu-button${open ? ' is-open' : ''}`} type="button" aria-label="Открыть меню" aria-expanded={open} onClick={() => setOpen(v => !v)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <nav className={`mobile-nav${open ? ' is-open' : ''}`} aria-label="Мобильная навигация">
        {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      {a11y && <A11yPanel onClose={() => setA11y(false)} />}
    </header>
  );
}
