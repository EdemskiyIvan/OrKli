'use client';

import { useState } from 'react';

/** Поиск по прейскуранту: скрывает строки и разделы без совпадений и раскрывает найденные. */
export function PriceSearch() {
  const [q, setQ] = useState('');
  const [count, setCount] = useState<number | null>(null);
  const run = (value: string) => {
    setQ(value);
    const words = value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    document.querySelectorAll<HTMLDetailsElement>('[data-prices] [data-group]').forEach(g => {
      let groupHits = 0;
      g.querySelectorAll<HTMLTableRowElement>('tr[data-q]').forEach(r => {
        const hit = words.every(w => (r.dataset.q || '').includes(w));
        r.hidden = !hit; if (hit) groupHits++;
      });
      g.querySelectorAll<HTMLElement>('[data-sub]').forEach(sub => { sub.hidden = !sub.querySelector('tr:not([hidden])'); });
      g.hidden = groupHits === 0;
      g.open = words.length > 0 && groupHits > 0;
      n += groupHits;
    });
    setCount(words.length ? n : null);
  };
  return (
    <div className="price-search">
      <label className="service-search"><span aria-hidden="true">⌕</span><input type="search" value={q} onChange={e => run(e.target.value)} placeholder="Например: ТТГ, УЗИ почек, консультация уролога" aria-label="Поиск по прейскуранту" /></label>
      {count !== null && <p className="explorer-count">{count ? `Найдено позиций: ${count}` : 'Ничего не найдено — уточните запрос или позвоните администратору.'}</p>}
    </div>
  );
}
