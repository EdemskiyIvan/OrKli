'use client';

import { useState } from 'react';

/** Фильтр карточек врачей по направлению (скрывает .doctor-cell без нужной услуги). */
export function DoctorFilter({ categories }: { categories: { slug: string; name: string }[] }) {
  const [cat, setCat] = useState('');
  const pick = (slug: string) => {
    setCat(slug);
    document.querySelectorAll<HTMLElement>('[data-doctors] .doctor-cell').forEach(el => {
      el.hidden = !!slug && !(el.dataset.services || '').split(' ').includes(slug);
    });
  };
  return (
    <div className="chips" role="group" aria-label="Фильтр по направлению">
      <button type="button" className={`chip${!cat ? ' is-active' : ''}`} onClick={() => pick('')}>Все врачи</button>
      {categories.map(c => <button key={c.slug} type="button" className={`chip${cat === c.slug ? ' is-active' : ''}`} onClick={() => pick(c.slug)}>{c.name}</button>)}
    </div>
  );
}
