'use client';

import { useMemo, useState, useTransition } from 'react';
import { saveSection } from '@/app/admin/actions';
import { FieldInput } from './Fields';
import type { PriceSection } from '@/lib/types';

type Prices = { updated: string; note: string; pdf?: string; sections: PriceSection[] };

/** Редактор прейскуранта: разделы, поиск по названию/коду, правка цен, добавление позиций, импорт CSV. */
export function PricesEditor({ initial }: { initial: Prices }) {
  const [p, setP] = useState(initial);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const set = (fn: (x: Prices) => Prices) => { setP(fn); setDirty(true); };
  const setItem = (si: number, ii: number, patch: object) =>
    set(x => ({ ...x, sections: x.sections.map((s, a) => (a !== si ? s : { ...s, items: s.items.map((it, b) => (b === ii ? { ...it, ...patch } : it)) })) }));

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (t: string) => words.every(w => t.toLowerCase().includes(w));
  const total = useMemo(() => p.sections.reduce((n, s) => n + s.items.length, 0), [p]);

  function importCsv(text: string) {
    // Формат: код;название;цена — обновляет существующие коды, остальные добавляет в последний раздел
    const rows = text.split(/\r?\n/).map(l => l.split(/;|\t/)).filter(r => r.length >= 3 && r[0].trim());
    let upd = 0, add = 0;
    set(x => {
      const sections = structuredClone(x.sections);
      const idx = new Map<string, { s: number; i: number }>();
      sections.forEach((s, a) => s.items.forEach((it, b) => idx.set(it.code, { s: a, i: b })));
      for (const [code, name, price] of rows) {
        const val = Number(String(price).replace(/[^\d,.]/g, '').replace(',', '.')) || null;
        const hit = idx.get(code.trim());
        if (hit) { sections[hit.s].items[hit.i] = { ...sections[hit.s].items[hit.i], name: name.trim() || sections[hit.s].items[hit.i].name, price: val }; upd++; }
        else { sections[sections.length - 1].items.push({ code: code.trim(), name: name.trim(), price: val }); add++; }
      }
      return { ...x, sections };
    });
    setMsg({ ok: true, text: `Импорт: обновлено ${upd}, добавлено ${add}. Проверьте и сохраните.` });
  }

  return (
    <div className="cms-form solo">
      <div className="cms-toolbar">
        <span>Позиций в прейскуранте: <b>{total}</b></span>
        <div className="cms-row">
          <label className="cms-btn ghost">Импорт CSV<input type="file" accept=".csv,.txt" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) importCsv(await f.text()); e.target.value = ''; }} /></label>
          <button type="button" className="cms-btn primary" disabled={pending || !dirty} onClick={() => start(async () => {
            const r = await saveSection('prices', p);
            setMsg(r.ok ? { ok: true, text: 'Прейскурант сохранён. Цены на страницах услуг обновятся автоматически.' } : { ok: false, text: r.error || 'Ошибка' });
            if (r.ok) setDirty(false);
          })}>{pending ? 'Сохраняем…' : dirty ? 'Сохранить изменения' : 'Сохранено'}</button>
        </div>
      </div>
      {msg && <p className={msg.ok ? 'cms-ok' : 'cms-error'}>{msg.text}</p>}
      <div className="cms-grid">
        <div className="cms-field"><span className="cms-label">Дата обновления цен</span><FieldInput f={{ key: 'updated', label: '', type: 'date' }} value={p.updated} onChange={v => set(x => ({ ...x, updated: v as string }))} /></div>
        <div className="cms-field"><span className="cms-label">PDF прейскуранта (для скачивания)</span><FieldInput f={{ key: 'pdf', label: '', type: 'file' }} value={p.pdf} onChange={v => set(x => ({ ...x, pdf: v as string }))} /></div>
        <div className="cms-field wide"><span className="cms-label">Примечание к ценам</span><FieldInput f={{ key: 'note', label: '', type: 'textarea' }} value={p.note} onChange={v => set(x => ({ ...x, note: v as string }))} /></div>
      </div>
      <p className="cms-hint">Импорт CSV: строки «код;название;цена». Существующие коды обновляются, новые попадают в последний раздел. Код позиции используется для привязки цен к страницам услуг.</p>
      <input className="cms-search big" placeholder="Поиск по названию или коду: «ТТГ», «3.0638»…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="cms-price-sections">
        {p.sections.map((s, si) => {
          const items = s.items.map((it, ii) => ({ it, ii })).filter(({ it }) => !words.length || match(`${it.code} ${it.name}`));
          if (words.length && !items.length) return null;
          const isOpen = open === s.num || words.length > 0;
          return (
            <div key={s.num} className="cms-price-section">
              <button type="button" className="cms-price-head" onClick={() => setOpen(isOpen && !words.length ? null : s.num)}>
                <span>{s.num}. {s.title}</span><small>{s.items.length} поз.</small><i>{isOpen ? '−' : '+'}</i>
              </button>
              {isOpen && (
                <div className="cms-price-items">
                  {items.map(({ it, ii }) => (
                    <div key={ii} className="cms-price-row">
                      <input className="code" value={it.code} onChange={e => setItem(si, ii, { code: e.target.value })} />
                      <input value={it.name} onChange={e => setItem(si, ii, { name: e.target.value })} />
                      <input className="price" type="number" value={it.price ?? ''} onChange={e => setItem(si, ii, { price: e.target.value === '' ? null : Number(e.target.value) })} />
                      <button type="button" className="cms-icon" title="Удалить позицию" onClick={() => set(x => ({ ...x, sections: x.sections.map((ss, a) => (a !== si ? ss : { ...ss, items: ss.items.filter((_, b) => b !== ii) })) }))}>×</button>
                    </div>
                  ))}
                  {!words.length && <button type="button" className="cms-btn" onClick={() => set(x => ({ ...x, sections: x.sections.map((ss, a) => (a !== si ? ss : { ...ss, items: [...ss.items, { code: `${s.num}.${String(Date.now()).slice(-4)}`, name: '', price: null }] })) }))}>+ Позиция в раздел</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" className="cms-btn" onClick={() => { const t = prompt('Название нового раздела'); if (t) set(x => ({ ...x, sections: [...x.sections, { num: String(Math.max(...x.sections.map(s => parseInt(s.num) || 0)) + 1), title: t, items: [] }] })); }}>+ Новый раздел</button>
    </div>
  );
}
