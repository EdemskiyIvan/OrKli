import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/store';
import { absUrl, serviceUrl, visible } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  const u = (path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] =>
    ({ url: absUrl(c.settings, path), priority, lastModified: lastModified ? new Date(lastModified) : undefined });
  return [
    ...c.pages.map(p => u(p.path, p.key === 'home' ? 1 : 0.8)),
    ...visible(c.services).map(s => u(serviceUrl(s), s.parent ? 0.8 : 0.9, s.updated)),
    ...visible(c.doctors).map(d => u(`/doctors/${d.slug}/`, 0.6)),
    ...visible(c.promos).map(p => u(`/promo/${p.slug}/`, 0.6)),
    ...visible(c.articles).map(a => u(`/blog/${a.slug}/`, 0.6, a.updated || a.date)),
    ...visible(c.documents).map(d => u(`/documents/${d.slug}/`, 0.3)),
  ];
}
