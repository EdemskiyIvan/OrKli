'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { MenuCol } from '@/lib/site';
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

export function Header({ phone, menu = [] }: { phone: string; menu?: MenuCol[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [a11y, setA11y] = useState(false);
  const [mega, setMega] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { setOpen(false); setMega(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMega(false); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  const show = () => { clearTimeout(timer.current); setMega(true); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMega(false), 180); };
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
          {NAV.map(([href, label]) => href === '/services/' && menu.length ? (
            <span key={href} className="nav-drop" onMouseEnter={show} onMouseLeave={hide}>
              <Link href={href} className={`${active(href) ? 'active' : ''}${mega ? ' is-open' : ''}`} aria-current={active(href) ? 'page' : undefined}
                aria-expanded={mega} aria-haspopup="true" onFocus={show}>{label}<i aria-hidden="true">⌄</i></Link>
            </span>
          ) : (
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
      {mega && (
        <div className="mega" onMouseEnter={show} onMouseLeave={hide}>
          <div className="container mega-inner">
            {menu.map((col, i) => (
              <div key={i} className="mega-col">
                <p>{col.title}</p>
                {col.items.map(it => <Link key={it.href + it.name} href={it.href} onClick={() => setMega(false)}>{it.name}</Link>)}
              </div>
            ))}
            <div className="mega-help">
              <span>Помощь с выбором</span>
              <b>Не знаете, к какому врачу обратиться? Администратор подскажет, с чего начать.</b>
              <button className="button js-appointment" type="button" onClick={() => setMega(false)}>Записаться <span aria-hidden="true">↗</span></button>
              <a href={tel} data-goal="phone_click">{phone}</a>
            </div>
          </div>
        </div>
      )}
      {a11y && <A11yPanel onClose={() => setA11y(false)} />}
    </header>
  );
}
