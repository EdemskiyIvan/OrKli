'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setLeadStatus, removeLead } from '@/app/admin/actions';
import type { Lead } from '@/lib/types';

const STATUS: Record<Lead['status'], string> = { new: 'Новая', done: 'Обработана', spam: 'Спам' };

export function LeadsTable({ leads }: { leads: Lead[] }) {
  const [filter, setFilter] = useState<'' | Lead['status']>('');
  const [pending, start] = useTransition();
  const router = useRouter();
  const list = leads.filter(l => !filter || l.status === filter);
  const csv = () => {
    const head = ['Дата', 'Имя', 'Телефон', 'Услуга', 'Комментарий', 'Форма', 'Страница', 'Статус'];
    const rows = leads.map(l => [new Date(l.createdAt).toLocaleString('ru-RU'), l.name, l.phone, l.service, l.question, l.form, l.page, STATUS[l.status]]);
    const text = [head, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = `zayavki-orkli-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };
  const act = (fn: () => Promise<void>) => start(async () => { await fn(); router.refresh(); });
  return (
    <div className="cms-form solo">
      <div className="cms-toolbar">
        <div className="cms-row">
          {(['', 'new', 'done', 'spam'] as const).map(s => (
            <button key={s} type="button" className={`cms-btn${filter === s ? ' primary' : ' ghost'}`} onClick={() => setFilter(s)}>
              {s ? STATUS[s] : 'Все'} ({s ? leads.filter(l => l.status === s).length : leads.length})
            </button>
          ))}
        </div>
        <button type="button" className="cms-btn" onClick={csv} disabled={!leads.length}>Выгрузить в Excel (CSV)</button>
      </div>
      {!list.length && <p className="cms-hint">Заявок пока нет.</p>}
      <div className={`cms-leads${pending ? ' is-busy' : ''}`}>
        {list.map(l => (
          <article key={l.id} className={`cms-lead status-${l.status}`}>
            <header><b>{l.name}</b><a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`}>{l.phone}</a><time>{new Date(l.createdAt).toLocaleString('ru-RU')}</time></header>
            {l.service && <p><small>Услуга:</small> {l.service}</p>}
            {l.question && <p><small>Комментарий:</small> {l.question}</p>}
            <p className="cms-hint">{l.form} · <a href={l.page} target="_blank" rel="noreferrer">{l.page}</a></p>
            <div className="cms-row">
              <select value={l.status} onChange={e => act(() => setLeadStatus(l.id, e.target.value as Lead['status']))}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button type="button" className="cms-btn ghost danger" onClick={() => confirm('Удалить заявку?') && act(() => removeLead(l.id))}>Удалить</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
