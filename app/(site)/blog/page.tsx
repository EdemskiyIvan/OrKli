import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent } from '@/lib/store';
import { formatDate, visible } from '@/lib/site';
import { InnerHero, ArticleCard, AppointmentBand } from '@/components/Blocks';
import { BlogFilter } from '@/components/BlogFilter';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'blog')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/blog/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function BlogPage() {
  const c = await getContent();
  const list = visible(c.articles).sort((a, b) => b.date.localeCompare(a.date));
  const [top] = list;
  const cats = [...new Set(list.map(a => a.category))];
  return (
    <>
      <InnerHero c={c} crumbs={[['Блог', '/blog/']]} eyebrow="Блог клиники" title={<>Полезные материалы<br /><em>для пациентов</em></>}
        lead="Простым языком о подготовке к обследованиям, симптомах и профилактике. Материалы носят справочный характер и не заменяют консультацию врача." />
      <section className="inner-section">
        <div className="container">
          {top && (
            <Link className="featured-article" href={`/blog/${top.slug}/`}>
              <div><span className="tag">{top.category}</span><small>{formatDate(top.date)} · {top.read} мин чтения</small></div>
              <div><h2>{top.title}</h2><p>{top.lead}</p><b>Читать статью <i>→</i></b></div>
            </Link>
          )}
          <BlogFilter cats={cats} />
          <div className="article-grid" data-articles>{list.map(a => <ArticleCard key={a.slug} a={a} />)}</div>
        </div>
      </section>
      <AppointmentBand c={c} eyebrow="Остались вопросы?" title={<>Задайте их<br /><em>администратору</em></>} form="Блог — вопрос" />
    </>
  );
}
