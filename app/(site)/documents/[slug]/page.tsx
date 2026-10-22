import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { visible } from '@/lib/site';
import { seed } from '@/lib/seed';
import { InnerHero, Md } from '@/components/Blocks';

export const dynamicParams = true;
export function generateStaticParams() { return seed.documents.map(d => ({ slug: d.slug })); }

async function find(slug: string) {
  const c = await getContent();
  return { c, d: c.documents.find(x => x.slug === slug && !x.hidden) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { d } = await find((await params).slug);
  if (!d) return {};
  return { title: { absolute: `${d.title} — клиника ОрКли` }, description: d.description, alternates: { canonical: `/documents/${d.slug}/` } };
}

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { c, d } = await find((await params).slug);
  if (!d) notFound();
  const others = visible(c.documents).filter(x => x.slug !== d.slug).sort((a, b) => a.order - b.order);
  return (
    <>
      <InnerHero c={c} crumbs={[['Документы', '/documents/'], [d.title, `/documents/${d.slug}/`]]} eyebrow="Документы" title={d.title} lead={d.description}>
        {d.file && <a className="button" href={d.file} target="_blank" rel="noreferrer">Открыть документ (PDF) <span>↗</span></a>}
      </InnerHero>
      <section className="inner-section">
        <div className="container article-layout">
          <article>{d.body ? <Md className="article-body" text={d.body} /> : <p className="copy-muted">Документ доступен по ссылке выше.</p>}</article>
          <aside className="article-aside"><div><span className="tag">Другие документы</span><ul className="aside-links">{others.map(o => <li key={o.slug}><Link href={`/documents/${o.slug}/`}>{o.title}</Link></li>)}</ul></div></aside>
        </div>
      </section>
    </>
  );
}
