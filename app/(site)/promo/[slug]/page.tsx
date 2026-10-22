import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { formatDate, visible } from '@/lib/site';
import { seed } from '@/lib/seed';
import { InnerHero, Eyebrow, PromoCard, AppointmentBand } from '@/components/Blocks';

export const dynamicParams = true;
export function generateStaticParams() { return seed.promos.map(p => ({ slug: p.slug })); }

async function find(slug: string) {
  const c = await getContent();
  return { c, p: c.promos.find(x => x.slug === slug && !x.hidden) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { p } = await find((await params).slug);
  if (!p) return {};
  const title = p.seo.title || `${p.title} — акция клиники ОрКли`;
  return { title: { absolute: title }, description: p.seo.description || p.lead, alternates: { canonical: `/promo/${p.slug}/` }, openGraph: { title, description: p.lead } };
}

export default async function PromoItem({ params }: { params: Promise<{ slug: string }> }) {
  const { c, p } = await find((await params).slug);
  if (!p) notFound();
  const others = visible(c.promos).filter(o => o.slug !== p.slug).slice(0, 2);
  const svc = c.services.find(s => s.slug === p.service);
  return (
    <>
      <InnerHero c={c} crumbs={[['Акции', '/promo/'], [p.title, `/promo/${p.slug}/`]]} eyebrow={p.tag} title={p.title} lead={p.lead}>
        <button className="button js-appointment" type="button" data-service={svc?.name || ''}>Записаться по акции <span>↗</span></button>
      </InnerHero>
      <section className="inner-section">
        <div className="container two-col">
          <div><Eyebrow>Что входит</Eyebrow><h2>Состав<br /><em>программы</em></h2><ul className="symptom-list">{p.includes.map((i, n) => <li key={i}><b>0{n + 1}</b><span>{i}</span></li>)}</ul></div>
          <div><Eyebrow>Кому подойдёт</Eyebrow><h2>Когда стоит<br /><em>обратиться</em></h2><div className="inner-list">{p.forWhom.map(i => <span key={i}>{i}</span>)}</div></div>
        </div>
      </section>
      <section className="inner-section pale">
        <div className="container terms">
          <article><b>Срок действия</b><p>Предложение действует до {formatDate(p.until)}.</p></article>
          <article><b>Стоимость</b><p>{p.price || 'Уточняется у администратора при записи и подтверждается до посещения клиники.'}</p></article>
          <article><b>Важно</b><p>{p.note}</p></article>
          <article><b>Направление</b><p>{svc ? <Link className="text-button" href={`/services/${svc.slug}/`}>{svc.name} <span>→</span></Link> : '—'}</p></article>
        </div>
        <div className="container"><p className="legal-note">{c.settings.disclaimer} {c.settings.footerNote}</p></div>
      </section>
      {others.length > 0 && (
        <section className="inner-section">
          <div className="container">
            <div className="section-heading"><div><Eyebrow>Другие предложения</Eyebrow><h2>Возможно,<br /><em>вам подойдёт</em></h2></div><Link className="text-button" href="/promo/">Все акции <span>→</span></Link></div>
            <div className="promo-grid">{others.map(o => <PromoCard key={o.slug} p={o} />)}</div>
          </div>
        </section>
      )}
      <AppointmentBand c={c} eyebrow="Запись" title={<>Запишитесь на<br /><em>«{p.title}»</em></>} form={`Акция: ${p.title}`} defaultService={svc?.name} />
    </>
  );
}
