import Link from 'next/link';
import type { Content } from '@/lib/types';
import { directions, serviceUrl, telHref } from '@/lib/site';

export function Footer({ content: c }: { content: Content }) {
  const s = c.settings;
  const dirs = directions(c).slice(0, 8);
  const social = [['ВКонтакте', s.vk], ['Telegram', s.telegram], ['MAX', s.max]].filter(([, u]) => u);
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <Link className="brand brand-light" href="/" aria-label="ОрКли — на главную">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/brand/logo.png" alt="Госпиталь ОрКли" width={855} height={1070} loading="lazy" />
        </Link>
        <div><b>Услуги</b>{dirs.map(d => <Link key={d.slug} href={serviceUrl(d)}>{d.name}</Link>)}<Link href="/services/">Все услуги</Link><Link href="/prices/">Цены</Link></div>
        <div><b>Пациентам</b><Link href="/about/">О клинике</Link><Link href="/doctors/">Врачи</Link><Link href="/promo/">Акции и предложения</Link><Link href="/blog/">Блог</Link><Link href="/documents/">Документы и лицензия</Link></div>
        <div><b>Контакты</b><a href={telHref(s.phone)}>{s.phone}</a>{s.phone2 && <a href={telHref(s.phone2)}>{s.phone2}</a>}<a href={`mailto:${s.email}`}>{s.email}</a><span>{s.address.replace('Санкт-Петербург, ', 'Санкт-Петербург,\n')}<br />{s.addressNote}</span>
          <span>{s.hours.map(h => <span key={h.days} className="footer-hours">{h.days}: {h.time}<br /></span>)}</span>
          {social.length > 0 && <span className="footer-social">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer" data-goal={`social_${n}`}>{n}</a>)}</span>}
        </div>
      </div>
      <div className="container footer-bottom"><span>© {s.legalName}, 1998–{new Date().getFullYear()}. Лицензия {s.license.split(',')[0]}</span><span>{s.footerNote}</span><nav className="footer-docs" aria-label="Документы"><Link href="/documents/politika-konfidencialnosti/">Политика конфиденциальности</Link><Link href="/documents/soglasie/">Согласие на обработку персональных данных</Link><Link href="/documents/">Документы и лицензия</Link></nav><a className="footer-dev" href="https://montas.io" target="_blank" rel="noopener">Разработка сайта — montas.io</a></div>
    </footer>
  );
}
