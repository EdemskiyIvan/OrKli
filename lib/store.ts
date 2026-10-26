import 'server-only';
import { list, put, del } from '@vercel/blob';
import { unstable_cache, updateTag } from 'next/cache';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import type { Content, Lead } from './types';
import { seed } from './seed';

// Контент хранится одним JSON-документом в Vercel Blob. CDN Blob кэширует
// фиксированные URL минимум на минуту, поэтому каждая запись — новый файл
// content/v<время>.json, а чтение берёт самый свежий через list().
// Без BLOB_READ_WRITE_TOKEN (локальная разработка) — файл .data/content.json.

const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const LOCAL = path.join(process.cwd(), '.data');

async function readRaw(prefix: string): Promise<unknown | null> {
  if (!hasBlob()) {
    try { return JSON.parse(await fs.readFile(path.join(LOCAL, `${prefix}.json`), 'utf8')); } catch { return null; }
  }
  const { blobs } = await list({ prefix: `${prefix}/v`, limit: 1000 });
  if (!blobs.length) return null;
  const latest = [...blobs].sort((a, b) => b.pathname.localeCompare(a.pathname))[0];
  const res = await fetch(latest.url, { cache: 'no-store' });
  return res.ok ? res.json() : null;
}

async function writeRaw(prefix: string, data: unknown) {
  const body = JSON.stringify(data);
  if (!hasBlob()) {
    await fs.mkdir(LOCAL, { recursive: true });
    await fs.writeFile(path.join(LOCAL, `${prefix}.json`), body);
    return;
  }
  await put(`${prefix}/v${Date.now()}.json`, body, { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  try {
    const { blobs } = await list({ prefix: `${prefix}/v`, limit: 1000 });
    const stale = [...blobs].sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(20);
    if (stale.length) await del(stale.map(b => b.url));
  } catch { /* старые версии чистятся по возможности */ }
}

/** Сохранённое поверх значений по умолчанию: новые поля из seed появляются и в старых сохранениях. */
function merge(stored: Partial<Content> | null): Content {
  if (!stored) return seed;
  return {
    ...seed,
    ...stored,
    settings: { ...seed.settings, ...stored.settings },
    home: { ...seed.home, ...stored.home },
    about: { ...seed.about, ...stored.about },
    prices: { ...seed.prices, ...stored.prices },
    pages: seed.pages.map(p => ({ ...p, ...stored.pages?.find(s => s.key === p.key) })),
  };
}

export const getContent = unstable_cache(
  async () => merge((await readRaw('content')) as Partial<Content> | null),
  // Хэш seed в ключе: после деплоя с новым стартовым контентом кэш не отдаёт старый.
  ['content', createHash('sha1').update(JSON.stringify(seed)).digest('hex').slice(0, 12)],
  { tags: ['content'] },
);

export async function getContentFresh(): Promise<Content> {
  return merge((await readRaw('content')) as Partial<Content> | null);
}

export async function saveContent(content: Content) {
  await writeRaw('content', content);
  updateTag('content');
}

// Заявки: каждая — отдельный файл, чтобы параллельные отправки не затирали друг друга.

export async function saveLead(lead: Lead) {
  if (!hasBlob()) {
    await fs.mkdir(path.join(LOCAL, 'leads'), { recursive: true });
    await fs.writeFile(path.join(LOCAL, 'leads', `${lead.id}.json`), JSON.stringify(lead));
    return;
  }
  await put(`leads/${lead.id}.json`, JSON.stringify(lead), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
}

export async function listLeads(): Promise<(Lead & { url?: string })[]> {
  if (!hasBlob()) {
    try {
      const files = await fs.readdir(path.join(LOCAL, 'leads'));
      const items = await Promise.all(files.map(async f => JSON.parse(await fs.readFile(path.join(LOCAL, 'leads', f), 'utf8'))));
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch { return []; }
  }
  const { blobs } = await list({ prefix: 'leads/', limit: 1000 });
  const items = await Promise.all(blobs.map(async b => {
    try { const r = await fetch(b.url, { cache: 'no-store' }); return { ...(await r.json()), url: b.url }; } catch { return null; }
  }));
  return items.filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateLead(id: string, status: Lead['status']) {
  const all = await listLeads();
  const lead = all.find(l => l.id === id);
  if (!lead) return;
  const { url, ...rest } = lead;
  if (!hasBlob()) { await saveLead({ ...rest, status }); return; }
  await put(`leads/${id}.json`, JSON.stringify({ ...rest, status }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
  if (url) await del(url);
}

export async function deleteLead(id: string) {
  const lead = (await listLeads()).find(l => l.id === id);
  if (!lead) return;
  if (!hasBlob()) { await fs.rm(path.join(LOCAL, 'leads', `${id}.json`), { force: true }); return; }
  if (lead.url) await del(lead.url);
}
