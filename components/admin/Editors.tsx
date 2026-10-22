'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { saveSection } from '@/app/admin/actions';
import { FieldRow, slugify, type Field, type Prices } from './Fields';
import { schemas, titleOf, type Ctx } from './schemas';

type Item = Record<string, unknown> & { slug?: string; parent?: string; hidden?: boolean; order?: number };

function useSaver(section: string) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const save = (value: unknown, after?: () => void) => start(async () => {
    const r = await saveSection(section as never, value);
    setMsg(r.ok ? { ok: true, text: `Сохранено в ${new Date().toLocaleTimeString('ru-RU')}. Сайт обновится в течение минуты.` } : { ok: false, text: r.error || 'Ошибка' });
    if (r.ok) after?.();
  });
  return { pending, msg, save };
}

function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}

const urlOf = (section: string, it: Item) =>
  section === 'services' ? `/services/${it.parent ? it.parent + '/' : ''}${it.slug}/`
    : section === 'doctors' ? `/doctors/${it.slug}/`
      : section === 'promos' ? `/promo/${it.slug}/`
        : section === 'articles' ? `/blog/${it.slug}/`
          : `/documents/${it.slug}/`;

/** Редактор коллекции: список слева, форма справа. Сохраняется вся коллекция разом. */
export function CollectionEditor({ section, initial, ctx, prices, blank }: { section: string; initial: Item[]; ctx: Ctx; prices?: Prices; blank: Item }) {
  const [items, setItems] = useState<Item[]>(initial);
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState('');
  const [dirty, setDirty] = useState(false);
  const { pending, msg, save } = useSaver(section);
  useLeaveGuard(dirty);

  const cur = items[sel];
  const fields: Field[] = cur ? schemas[section](cur, ctx) : [];
  const update = (k: string, v: unknown) => { setItems(list => list.map((it, i) => (i === sel ? { ...it, [k]: v } : it))); setDirty(true); };
  const filtered = useMemo(() => items.map((it, i) => ({ it, i })).filter(({ it }) => titleOf(it).toLowerCase().includes(q.toLowerCase())), [items, q]);

  const add = () => {
    const n = { ...structuredClone(blank), slug: `novaya-${Date.now().toString(36)}`, order: items.length + 1 };
    setItems([...items, n]); setSel(items.length); setDirty(true);
  };
  const dup = () => {
    const n = { ...structuredClone(cur), slug: `${cur.slug}-kopiya`, hidden: true };
    setItems([...items.slice(0, sel + 1), n, ...items.slice(sel + 1)]); setSel(sel + 1); setDirty(true);
  };
  const del = () => {
    if (!confirm(`Удалить «${titleOf(cur)}»? Действие применится после сохранения.`)) return;
    setItems(items.filter((_, i) => i !== sel)); setSel(Math.max(0, sel - 1)); setDirty(true);
  };

  return (
    <div className="cms-collection">
      <div className="cms-list">
        <input className="cms-search" placeholder="Поиск…" value={q} onChange={e => setQ(e.target.value)} />
        <ul>
          {filtered.map(({ it, i }) => (
            <li key={i}><button type="button" className={i === sel ? 'is-active' : ''} onClick={() => setSel(i)}>
              <span>{it.parent ? '— ' : ''}{titleOf(it)}</span>{it.hidden && <em>скрыто</em>}
            </button></li>
          ))}
        </ul>
        <button type="button" className="cms-btn" onClick={add}>+ Добавить</button>
      </div>
      <div className="cms-form">
        <div className="cms-toolbar">
          <h2>{cur ? titleOf(cur) : 'Нет элементов'}</h2>
          <div className="cms-row">
            {cur && !cur.hidden && <a className="cms-btn ghost" href={urlOf(section, cur)} target="_blank" rel="noreferrer">Открыть на сайте ↗</a>}
            {cur && <button type="button" className="cms-btn ghost" onClick={dup}>Дублировать</button>}
            {cur && <button type="button" className="cms-btn danger" onClick={del}>Удалить</button>}
            <button type="button" className="cms-btn primary" disabled={pending || !dirty} onClick={() => save(items, () => setDirty(false))}>{pending ? 'Сохраняем…' : dirty ? 'Сохранить изменения' : 'Сохранено'}</button>
          </div>
        </div>
        {msg && <p className={msg.ok ? 'cms-ok' : 'cms-error'}>{msg.text}</p>}
        {cur && (
          <div className="cms-grid">
            {fields.map(f => (
              <FieldRow key={f.key} f={f} value={cur[f.key]} prices={prices} onChange={v => {
                update(f.key, v);
                if ((f.key === 'name' || f.key === 'title') && String(cur.slug || '').startsWith('novaya-')) update('slug', slugify(String(v)));
              }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Редактор одного объекта (настройки, главная, «О клинике»). */
export function ObjectEditor({ section, initial, fields }: { section: string; initial: Record<string, unknown>; fields: Field[] }) {
  const [val, setVal] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const { pending, msg, save } = useSaver(section);
  useLeaveGuard(dirty);
  return (
    <div className="cms-form solo">
      <div className="cms-toolbar">
        <span />
        <button type="button" className="cms-btn primary" disabled={pending || !dirty} onClick={() => save(val, () => setDirty(false))}>{pending ? 'Сохраняем…' : dirty ? 'Сохранить изменения' : 'Сохранено'}</button>
      </div>
      {msg && <p className={msg.ok ? 'cms-ok' : 'cms-error'}>{msg.text}</p>}
      <div className="cms-grid">
        {fields.map(f => <FieldRow key={f.key} f={f} value={val[f.key]} onChange={v => { setVal(x => ({ ...x, [f.key]: v })); setDirty(true); }} />)}
      </div>
    </div>
  );
}

/** SEO статичных страниц: title/description с подсказками длины и превью сниппета. */
export function PagesSeoEditor({ initial, siteUrl }: { initial: { key: string; label: string; path: string; title: string; description: string }[]; siteUrl: string }) {
  const [pages, setPages] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const { pending, msg, save } = useSaver('pages');
  useLeaveGuard(dirty);
  return (
    <div className="cms-form solo">
      <div className="cms-toolbar"><span /><button type="button" className="cms-btn primary" disabled={pending || !dirty} onClick={() => save(pages, () => setDirty(false))}>{pending ? 'Сохраняем…' : dirty ? 'Сохранить изменения' : 'Сохранено'}</button></div>
      {msg && <p className={msg.ok ? 'cms-ok' : 'cms-error'}>{msg.text}</p>}
      {pages.map((p, i) => (
        <section key={p.key} className="cms-card cms-page-seo">
          <h3>{p.label} <a href={p.path} target="_blank" rel="noreferrer">{p.path} ↗</a></h3>
          <FieldRow f={{ key: 'seo', label: '', type: 'seo', fallback: { title: p.title, description: p.description, url: siteUrl + p.path } }}
            value={{ title: p.title, description: p.description }}
            onChange={v => { const x = v as { title?: string; description?: string }; setPages(ps => ps.map((pp, j) => (j === i ? { ...pp, title: x.title || '', description: x.description || '' } : pp))); setDirty(true); }} />
        </section>
      ))}
    </div>
  );
}
