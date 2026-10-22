'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export interface ExplorerItem { name: string; href: string; category: string; price: string; keywords: string }

/** Полный список услуг: поиск, фильтр по направлению, алфавитные группы. */
export function ServiceExplorer({ items, categories }: { items: ExplorerItem[]; categories: string[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = items
      .filter(i => !cat || i.category === cat)
      .filter(i => words.every(w => `${i.name} ${i.category} ${i.keywords}`.toLowerCase().includes(w)))
      .sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    const map = new Map<string, ExplorerItem[]>();
    for (const i of list) {
      const letter = i.name[0].toUpperCase();
      map.set(letter, [...(map.get(letter) || []), i]);
    }
    return [...map.entries()];
  }, [items, q, cat]);
  const total = groups.reduce((n, [, l]) => n + l.length, 0);

  return (
    <div className="explorer">
      <div className="explorer-controls">
        <label className="service-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Найти услугу: например, УЗИ щитовидной железы" value={q} onChange={e => setQ(e.target.value)} aria-label="Поиск по услугам" />
        </label>
        <div className="chips" role="group" aria-label="Фильтр по направлению">
          <button type="button" className={`chip${!cat ? ' is-active' : ''}`} onClick={() => setCat('')}>Все</button>
          {categories.map(c => <button key={c} type="button" className={`chip${cat === c ? ' is-active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      </div>
      <p className="explorer-count">{total ? `Найдено услуг: ${total}` : 'Ничего не нашлось. Оставьте заявку ниже — администратор подскажет подходящее направление.'}</p>
      <div className="az-list">
        {groups.map(([letter, list]) => (
          <section key={letter} className="az-group">
            <h3>{letter}</h3>
            <ul>
              {list.map(i => (
                <li key={i.name + i.href}>
                  <Link href={i.href}><span>{i.name}<small>{i.category}</small></span><b>{i.price}</b></Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
