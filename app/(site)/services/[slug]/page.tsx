import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { serviceUrl } from '@/lib/site';
import { ServicePage } from '@/components/ServicePage';
import { seed } from '@/lib/seed';

export const dynamicParams = true;
export function generateStaticParams() {
  return seed.services.filter(s => !s.parent).map(s => ({ slug: s.slug }));
}

async function find(slug: string) {
  const c = await getContent();
  const s = c.services.find(x => x.slug === slug && !x.parent && !x.hidden);
  return { c, s };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { s } = await find((await params).slug);
  if (!s) return {};
  const title = s.seo.title || `${s.name} в Санкт-Петербурге — клиника ОрКли`;
  const description = s.seo.description || s.lead;
  return { title: { absolute: title }, description, alternates: { canonical: serviceUrl(s) }, openGraph: { title, description, url: serviceUrl(s) } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { c, s } = await find((await params).slug);
  if (!s) notFound();
  return <ServicePage c={c} s={s} />;
}
