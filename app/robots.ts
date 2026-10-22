import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/store';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { settings } = await getContent();
  if (!settings.indexing) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: settings.siteUrl.replace(/\/$/, '') + '/sitemap.xml',
    host: settings.siteUrl,
  };
}
