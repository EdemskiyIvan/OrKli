// Генерирует страницы /promo/<slug>/ и /blog/<slug>/ и sitemap.xml из content.js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { promos, articles } = require('../content.js');
const root = process.env.OUT ? process.env.OUT.replace(/\/?$/, '/') : new URL('..', import.meta.url).pathname;
const ORIGIN = 'https://orkli.ru';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function shell({ title, description, page, slug }) {
  return `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><meta name="description" content="${esc(description)}"><title>${esc(title)}</title>${process.env.V1 ? '' : '<link rel="icon" type="image/svg+xml" href="/public/brand/mark.svg">'}<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/inner.css"></head><body data-page="${page}"${slug ? ` data-slug="${slug}"` : ''}><div id="app"></div><script src="/content.js"></script><script src="/inner.js"></script></body></html>\n`;
}
function write(path, html) { mkdirSync(root + path, { recursive: true }); writeFileSync(root + path + 'index.html', html); }

write('promo/', shell({ title: 'Акции и специальные предложения — клиника ОрКли', description: 'Специальные предложения клиники ОрКли: комплексные программы на консультации и диагностику в Санкт-Петербурге.', page: 'promo' }));
write('blog/', shell({ title: 'Блог клиники ОрКли — статьи для пациентов', description: 'Статьи о подготовке к обследованиям, симптомах и профилактике от клиники ОрКли.', page: 'blog' }));
for (const p of promos) write(`promo/${p.slug}/`, shell({ title: `${p.title} — акция клиники ОрКли`, description: p.lead, page: 'promo-item', slug: p.slug }));
for (const a of articles) write(`blog/${a.slug}/`, shell({ title: `${a.title} — блог ОрКли`, description: a.lead, page: 'article', slug: a.slug }));

let sm = readFileSync(root + 'sitemap.xml', 'utf8').replace(/\s*<url><loc>https:\/\/orkli\.ru\/(promo|blog)\/[^<]*<\/loc><\/url>/g, '');
const urls = ['promo/', ...promos.map(p => `promo/${p.slug}/`), 'blog/', ...articles.map(a => `blog/${a.slug}/`)];
sm = sm.replace('</urlset>', urls.map(u => `  <url><loc>${ORIGIN}/${u}</loc></url>\n`).join('') + '</urlset>');
writeFileSync(root + 'sitemap.xml', sm.replace(/\n{2,}/g, '\n'));
console.log(`pages: ${promos.length} promos, ${articles.length} articles`);
