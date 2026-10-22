import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { absUrl, formatDate, serviceUrl, visible } from '@/lib/site';
import { seed } from '@/lib/seed';
import { InnerHero, Eyebrow, Md, ArticleCard, AppointmentBand } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const dynamicParams = true;
export function generateStaticParams() { return seed.articles.map(a => ({ slug: a.slug })); }

async function find(slug: string) {
  const c = await getContent();
  return { c, a: c.articles.find(x => x.slug === slug && !x.hidden) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { a } = await find((await params).slug);
  if (!a) return {};
  const title = a.seo.title || `${a.title} — блог клиники ОрКли`;
  return { title: { absolute: title }, description: a.seo.description || a.lead, alternates: { canonical: `/blog/${a.slug}/` }, openGraph: { title, description: a.lead, type: 'article', publishedTime: a.date, modifiedTime: a.updated || a.date } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { c, a } = await find((await params).slug);
  if (!a) notFound();
  const svc = c.services.find(s => s.slug === a.service);
  const author = c.doctors.find(d => d.slug === a.author && !d.hidden);
  const reviewer = c.doctors.find(d => d.slug === a.reviewer && !d.hidden);
  const related = visible(c.articles).filter(o => o.slug !== a.slug).sort((x, y) => Number(y.category === a.category) - Number(x.category === a.category)).slice(0, 2);
  const person = (d: typeof author) => d && { '@type': 'Physician', name: d.name, jobTitle: d.position, url: absUrl(c.settings, `/doctors/${d.slug}/`) };
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'MedicalWebPage', headline: a.title, description: a.lead,
        datePublished: a.date, dateModified: a.updated || a.date, lastReviewed: a.updated || a.date,
        author: person(author) || { '@type': 'Organization', name: 'Клиника ОрКли' },
        reviewedBy: person(reviewer), publisher: { '@id': absUrl(c.settings, '/#clinic') },
        mainEntityOfPage: absUrl(c.settings, `/blog/${a.slug}/`),
      }} />
      <InnerHero c={c} crumbs={[['Блог', '/blog/'], [a.title, `/blog/${a.slug}/`]]} eyebrow={a.category} title={a.title} lead={a.lead}>
        <p className="article-byline">{formatDate(a.date)} · {a.read} мин чтения{a.updated && a.updated !== a.date ? ` · обновлено ${formatDate(a.updated)}` : ''}</p>
      </InnerHero>
      <section className="inner-section">
        <div className="container article-layout">
          <article>
            <Md className="article-body" text={a.body} />
            <div className="article-experts">
              {[['Автор', author], ['Медицинский эксперт', reviewer]].map(([label, d]) => d && typeof d === 'object' && (
                <Link key={label as string} href={`/doctors/${d.slug}/`} className="expert">
                  {d.photo && <Image src={d.photo} alt={d.name} width={64} height={80} />}
                  <span><small>{label as string}</small><b>{d.name}</b>{d.position}</span>
                </Link>
              ))}
              {!author && !reviewer && <p className="copy-muted">Материал подготовлен редакцией клиники ОрКли.</p>}
            </div>
            <p className="legal-note">Материал носит справочный характер и не является медицинской консультацией. Диагностику и лечение назначает врач.</p>
          </article>
          <aside className="article-aside">
            {svc && <div><span className="tag">Связанная услуга</span><h3>{svc.name}</h3><p>{svc.lead}</p><Link className="text-button" href={serviceUrl(svc)}>Об услуге <span>→</span></Link></div>}
            <button className="button js-appointment" type="button" data-service={svc?.name || ''}>Записаться на приём <span>↗</span></button>
          </aside>
        </div>
      </section>
      {related.length > 0 && (
        <section className="inner-section pale">
          <div className="container">
            <div className="section-heading"><div><Eyebrow>Читайте также</Eyebrow><h2>Ещё полезные<br /><em>материалы</em></h2></div><Link className="text-button" href="/blog/">Все статьи <span>→</span></Link></div>
            <div className="article-grid two">{related.map(r => <ArticleCard key={r.slug} a={r} />)}</div>
          </div>
        </section>
      )}
      <AppointmentBand c={c} eyebrow="Запись" title={<>Нужна консультация<br /><em>специалиста?</em></>} form={`Блог: ${a.title}`} defaultService={svc?.name} />
    </>
  );
}
