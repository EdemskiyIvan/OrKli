import type { Content, Offer, PriceItem, Service, Doctor, Settings } from './types';

export const serviceUrl = (s: Pick<Service, 'slug' | 'parent'>) =>
  s.parent ? `/services/${s.parent}/${s.slug}/` : `/services/${s.slug}/`;

export const visible = <T extends { hidden?: boolean }>(items: T[]) => items.filter(i => !i.hidden);

export const directions = (c: Content) =>
  visible(c.services).filter(s => !s.parent).sort((a, b) => a.order - b.order);

export const childrenOf = (c: Content, slug: string) =>
  visible(c.services).filter(s => s.parent === slug).sort((a, b) => a.order - b.order);

export const doctorsFor = (c: Content, slug: string): Doctor[] =>
  visible(c.doctors).filter(d => d.services.includes(slug)).sort((a, b) => a.order - b.order);

export function priceIndex(c: Content) {
  const map = new Map<string, PriceItem>();
  for (const s of c.prices.sections) for (const i of s.items) map.set(i.code, i);
  return map;
}

export function offerPrice(o: Offer, idx: Map<string, PriceItem>): number | null {
  if (o.code && idx.has(o.code)) return idx.get(o.code)!.price;
  return o.price ?? null;
}

export const rub = (n: number | null | undefined) =>
  n == null ? 'по запросу' : `${n.toLocaleString('ru-RU').replace(/,/g, ' ')} ₽`;

/** Минимальная цена консультации направления — для «от … ₽» на карточках. */
export function priceFrom(s: Service, idx: Map<string, PriceItem>) {
  const priced = s.offers.map(o => ({ o, p: offerPrice(o, idx) })).filter((x): x is { o: Offer; p: number } => typeof x.p === 'number');
  // «от» считаем по консультациям, если они есть: иначе на карточке окажется самый дешёвый анализ
  const consult = priced.filter(x => /консультац|при[её]м/i.test(x.o.name) && !/повторн/i.test(x.o.name));
  const base = consult.length ? consult : priced;
  return base.length ? Math.min(...base.map(x => x.p)) : null;
}

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export function formatDate(iso: string) {
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(+d)) return iso;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const telHref = (phone: string) => 'tel:' + phone.replace(/[^\d+]/g, '');

export const absUrl = (s: Settings, path: string) => s.siteUrl.replace(/\/$/, '') + path;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (t: string) =>
  esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, h) => `<a href="${h.replace(/"/g, '')}">${a}</a>`);

/** Простой markdown: абзацы, «## »/«### » заголовки, «- » и «1. » списки, **жирный**, [ссылки](url). */
export function md(text: string): string {
  const out: string[] = [];
  for (const block of (text || '').trim().split(/\n\s*\n/)) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    let para: string[] = [];
    let list: { tag: 'ul' | 'ol'; items: string[] } | null = null;
    const flush = () => {
      if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`), (para = []);
      if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`), (list = null);
    };
    for (const l of lines) {
      const h = /^(#{2,3})\s+(.*)$/.exec(l);
      const ul = /^[-•]\s+(.*)$/.exec(l);
      const ol = /^\d+[.)]\s+(.*)$/.exec(l);
      if (h) { flush(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); }
      else if (ul || ol) {
        const tag = ul ? 'ul' : 'ol';
        if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; }
        if (!list || list.tag !== tag) { if (list) flush(); list = { tag, items: [] }; }
        list.items.push((ul || ol)![1]);
      } else if (list) list.items[list.items.length - 1] += ' ' + l;
      else para.push(l);
    }
    flush();
  }
  return out.join('');
}

/** Текст FAQ/описаний без разметки — для JSON-LD и meta. */
export const plain = (t: string) =>
  t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^#+\s*/gm, '').replace(/\*\*/g, '').replace(/^[-•]\s+/gm, '').replace(/\s+/g, ' ').trim();

export interface MenuCol { title: string; items: { name: string; href: string }[] }

/** Колонки выпадающего меню «Услуги» — собираются из услуг CMS по типу. */
export function servicesMenu(c: Content): MenuCol[] {
  const all = visible(c.services).sort((a, b) => a.order - b.order);
  const link = (s: Service) => ({ name: s.name, href: serviceUrl(s) });
  const consult = all.filter(s => !s.parent && s.kind === 'direction');
  return [
    { title: 'Консультации врачей', items: consult.slice(0, Math.ceil(consult.length / 2)).map(link) },
    { title: ' ', items: consult.slice(Math.ceil(consult.length / 2)).map(link) },
    { title: 'Диагностика', items: all.filter(s => s.kind === 'diagnostics').map(link) },
    { title: 'Лечение и процедуры', items: [...all.filter(s => s.kind === 'procedure').map(link), { name: 'Все услуги', href: '/services/' }, { name: 'Цены', href: '/prices/' }, { name: 'Акции', href: '/promo/' }] },
  ].filter(col => col.items.length);
}
