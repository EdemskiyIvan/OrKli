import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent } from '@/lib/store';
import { visible } from '@/lib/site';
import { InnerHero, Eyebrow } from '@/components/Blocks';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'documents')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/documents/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function DocumentsPage() {
  const c = await getContent();
  const docs = visible(c.documents).sort((a, b) => a.order - b.order);
  const s = c.settings;
  return (
    <>
      <InnerHero c={c} crumbs={[['Документы', '/documents/']]} eyebrow="Документы" title={<>Правовая информация<br /><em>и документы</em></>}
        lead="Лицензия на медицинскую деятельность, сведения о юридическом лице, политика обработки персональных данных и другие документы клиники." />
      <section className="inner-section">
        <div className="container">
          <div className="info-stack docs-stack">
            {docs.map((d, i) => (
              <article key={d.slug}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <h2><Link href={`/documents/${d.slug}/`}>{d.title}</Link></h2>
                <p>{d.description}</p>
                <Link className="text-button" href={`/documents/${d.slug}/`}>Открыть <span>→</span></Link>
              </article>
            ))}
          </div>
          <div className="price-note docs-legal"><span>Юрлицо</span><p>{s.legalName}, ИНН {s.inn}. {s.postalAddress}. Лицензия {s.license}.</p></div>
          <p className="legal-note">{s.footerNote}</p>
        </div>
      </section>
      <section className="inner-section pale">
        <div className="container two-col">
          <div><Eyebrow>Важно</Eyebrow><h2>Медицинский<br /><em>дисклеймер</em></h2></div>
          <p className="copy-muted">Информация на сайте носит справочный характер и не является медицинской консультацией. Диагностику и лечение назначает врач. {s.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
