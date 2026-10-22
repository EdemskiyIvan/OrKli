'use client';

import { useEffect, useState } from 'react';

type A11y = { on: boolean; fs: '1' | '2' | '3'; scheme: 'bw' | 'wb' | 'blue'; noimg: boolean };
const DEF: A11y = { on: false, fs: '1', scheme: 'bw', noimg: false };

function apply(a: A11y) {
  const h = document.documentElement;
  h.classList.toggle('a11y', a.on);
  h.classList.toggle('a11y-noimg', a.on && a.noimg);
  if (a.on) { h.dataset.fs = a.fs; h.dataset.scheme = a.scheme; } else { delete h.dataset.fs; delete h.dataset.scheme; }
  try { localStorage.setItem('a11y', JSON.stringify(a)); } catch { /* приватный режим */ }
}

/** Версия для слабовидящих: размер шрифта, цветовая схема, отключение изображений (ГОСТ Р 52872). */
export function A11yPanel({ onClose }: { onClose: () => void }) {
  const [a, setA] = useState<A11y>(DEF);
  useEffect(() => { try { setA({ ...DEF, ...JSON.parse(localStorage.getItem('a11y') || '{}') }); } catch { /* */ } }, []);
  const set = (patch: Partial<A11y>) => { const next = { ...a, on: true, ...patch }; setA(next); apply(next); };
  return (
    <div className="a11y-panel" role="dialog" aria-label="Настройки для слабовидящих">
      <div className="container a11y-inner">
        <div className="a11y-group"><span>Размер шрифта</span>
          {(['1', '2', '3'] as const).map((fs, i) => (
            <button key={fs} type="button" className={a.on && a.fs === fs ? 'is-active' : ''} onClick={() => set({ fs })} style={{ fontSize: 14 + i * 4 }}>А</button>
          ))}
        </div>
        <div className="a11y-group"><span>Цвет</span>
          <button type="button" className={`sch-bw${a.on && a.scheme === 'bw' ? ' is-active' : ''}`} onClick={() => set({ scheme: 'bw' })}>Ц</button>
          <button type="button" className={`sch-wb${a.on && a.scheme === 'wb' ? ' is-active' : ''}`} onClick={() => set({ scheme: 'wb' })}>Ц</button>
          <button type="button" className={`sch-blue${a.on && a.scheme === 'blue' ? ' is-active' : ''}`} onClick={() => set({ scheme: 'blue' })}>Ц</button>
        </div>
        <div className="a11y-group"><span>Изображения</span>
          <button type="button" className={a.on && !a.noimg ? 'is-active' : ''} onClick={() => set({ noimg: false })}>Вкл</button>
          <button type="button" className={a.on && a.noimg ? 'is-active' : ''} onClick={() => set({ noimg: true })}>Выкл</button>
        </div>
        <div className="a11y-group">
          <button type="button" className="a11y-reset" onClick={() => { setA(DEF); apply(DEF); onClose(); }}>Обычная версия</button>
          <button type="button" aria-label="Закрыть панель" onClick={onClose}>×</button>
        </div>
      </div>
    </div>
  );
}
