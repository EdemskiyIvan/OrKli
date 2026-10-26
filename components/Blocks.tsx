import Link from 'next/link';
import Image from 'next/image';
import { Fragment } from 'react';
import type { Content, Doctor, Promo, Article, Service, Offer } from '@/lib/types';
import { md, formatDate, serviceUrl, rub, offerPrice, priceIndex, directions } from '@/lib/site';
import { LeadForm } from './LeadForm';
import { JsonLd, breadcrumbLd } from './JsonLd';

/** Заголовок из CMS: перенос строки — <br>, *текст* — акцентная часть (<em>). */
export function T({ text }: { text: string }) {
  return <>{text.split('\n').map((line, i) => (
    <Fragment key={i}>{i > 0 && <br />}{line.split(/(\*[^*]+\*)/).map((p, j) => p.startsWith('*') && p.endsWith('*') ? <em key={j}>{p.slice(1, -1)}</em> : p)}</Fragment>
  ))}</>;
}

export function Md({ text, className }: { text: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: md(text) }} />;
}

export function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`eyebrow${light ? ' light' : ''}`}><span></span>{children}</p>;
}

/** Первый экран внутренней страницы с хлебными крошками (+ BreadcrumbList). */
export function InnerHero({ c, crumbs, eyebrow, title, lead, children, className = '' }: {
  c: Content; crumbs: [string, string][]; eyebrow: string; title: React.ReactNode; lead?: string; children?: React.ReactNode; className?: string;
}) {
  const all: [string, string][] = [['Главная', '/'], ...crumbs];
  return (
    <section className={`inner-hero ${className}`}>
      <JsonLd data={breadcrumbLd(c, all)} />
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          {all.map(([n, h], i) => (
            <Fragment key={h}>{i > 0 && <span aria-hidden="true">•</span>}{i < all.length - 1 ? <Link href={h}>{n}</Link> : <b aria-current="page">{n}</b>}</Fragment>
          ))}
        </nav>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function AppointmentBand({ c, eyebrow = 'Запись на приём', title, form, defaultService, compact }: {
  c: Content; eyebrow?: string; title: React.ReactNode; form: string; defaultService?: string; compact?: boolean;
}) {
  const s = c.settings;
  return (
    <section className={`appointment-band${compact ? ' compact' : ''}`}>
      <div className="container appointment-layout">
        <div>
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h2>{title}</h2>
          <div className="band-contacts">
            <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a>
            <span>{s.hours[0]?.days} {s.hours[0]?.time} · {s.address.replace('Санкт-Петербург, ', '')}</span>
          </div>
        </div>
        <LeadForm variant="inner" form={form} services={directions(c).map(d => ({ slug: d.slug, name: d.name }))} defaultService={defaultService} captchaKey={s.smartCaptchaKey} />
      </div>
    </section>
  );
}

export function DoctorCard({ d, c }: { d: Doctor; c: Content }) {
  const svc = c.services.filter(s => d.services.includes(s.slug) && !s.hidden && !s.parent).map(s => s.name);
  return (
    <article className="doctor-card">
      <Link className="doctor-photo" href={`/doctors/${d.slug}/`} tabIndex={-1}>
        {d.photo ? <Image src={d.photo} alt={`${d.name} — ${d.position}`} width={800} height={1000} sizes="(max-width: 760px) 100vw, 400px" /> : <span className="doctor-photo-empty" aria-hidden="true">+</span>}
      </Link>
      <div className="doctor-card-copy">
        <span>{d.position}</span>
        <h3><Link href={`/doctors/${d.slug}/`}>{d.name}</Link></h3>
        {(d.degree || d.experience) && <p>{[d.degree, d.experience && `Стаж ${d.experience}`].filter(Boolean).join(' · ')}</p>}
        {svc.length > 0 && <div className="doctor-tags">{svc.slice(0, 3).map(n => <small key={n}>{n}</small>)}</div>}
        {d.group === 'doctor'
          ? <button className="text-button js-appointment" type="button" data-service={svc[0] || ''}>Записаться <span>→</span></button>
          : <Link className="text-button" href={`/doctors/${d.slug}/`}>Подробнее <span>→</span></Link>}
      </div>
    </article>
  );
}

export function ServiceCard({ s, from }: { s: Service; from?: number | null }) {
  return (
    <Link className="catalog-card" href={serviceUrl(s)} data-search={`${s.name} ${s.short} ${s.keywords || ''}`.toLowerCase()} data-kind={s.kind}>
      <span aria-hidden="true">↗</span>
      <h3>{s.name}</h3>
      <p>{s.short}</p>
      <b>{from ? `от ${rub(from)}` : 'Подробнее'}</b>
    </Link>
  );
}

export function PromoCard({ p }: { p: Promo }) {
  return (
    <Link className="promo-card" href={`/promo/${p.slug}/`}>
      <div className="promo-top"><span className="tag">{p.tag}</span><small>до {formatDate(p.until)}</small></div>
      <h3>{p.title}</h3>
      <p>{p.lead}</p>
      <ul>{p.includes.map(i => <li key={i}>{i}</li>)}</ul>
      {p.price && <strong className="promo-price">{p.price.split(' с ')[0]}</strong>}
      <b>Подробнее <i>→</i></b>
    </Link>
  );
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link className="article-card" href={`/blog/${a.slug}/`} data-category={a.category}>
      <div className="article-meta"><span className="tag">{a.category}</span><small>{formatDate(a.date)} · {a.read} мин</small></div>
      <h3>{a.title}</h3>
      <p>{a.lead}</p>
      <b>Читать <i>→</i></b>
    </Link>
  );
}

export function OfferTable({ c, offers }: { c: Content; offers: Offer[] }) {
  const idx = priceIndex(c);
  return (
    <div className="offer-table" role="table" aria-label="Стоимость услуг">
      {offers.map(o => (
        <div className="offer-row" role="row" key={o.name}>
          <span role="cell">{o.name}{o.note && <small>{o.note}</small>}</span>
          <b role="cell">{rub(offerPrice(o, idx))}</b>
        </div>
      ))}
    </div>
  );
}

export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>{f.q}<span aria-hidden="true">+</span></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
