'use client';

import { useState } from 'react';

export function BlogFilter({ cats }: { cats: string[] }) {
  const [cat, setCat] = useState('');
  const pick = (v: string) => {
    setCat(v);
    document.querySelectorAll<HTMLElement>('[data-articles] .article-card').forEach(el => { el.hidden = !!v && el.dataset.category !== v; });
  };
  return (
    <div className="chips" role="group" aria-label="Рубрики">
      <button type="button" className={`chip${!cat ? ' is-active' : ''}`} onClick={() => pick('')}>Все</button>
      {cats.map(c => <button key={c} type="button" className={`chip${cat === c ? ' is-active' : ''}`} onClick={() => pick(c)}>{c}</button>)}
    </div>
  );
}
