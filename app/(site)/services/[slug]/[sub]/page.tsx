import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { serviceUrl } from '@/lib/site';
import { ServicePage } from '@/components/ServicePage';
import { seed } from '@/lib/seed';

export const dynamicParams = true;
export function generateStaticParams() {
  return seed.services.filter(s => s.parent).map(s => ({ slug: s.parent!, sub: s.slug }));
}

async function find(slug: string, sub: string) {
  const c = await getContent();
  const s = c.services.find(x => x.slug === sub && x.parent === slug && !x.hidden);
  return { c, s };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; sub: string }> }): Promise<Metadata> {
  const p = await params;
  const { s } = await find(p.slug, p.sub);
  if (!s) return {};
  const title = s.seo.title || `${s.name} в Санкт-Петербурге — клиника ОрКли`;
  const description = s.seo.description || s.lead;
  return { title: { absolute: title }, description, alternates: { canonical: serviceUrl(s) }, openGraph: { title, description, url: serviceUrl(s) } };
}

export default async function Page({ params }: { params: Promise<{ slug: string; sub: string }> }) {
  const p = await params;
  const { c, s } = await find(p.slug, p.sub);
  if (!s) notFound();
  return <ServicePage c={c} s={s} />;
}
