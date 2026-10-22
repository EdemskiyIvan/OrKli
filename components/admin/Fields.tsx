'use client';

import { useRef, useState } from 'react';

export type Opt = { value: string; label: string };
export type Field = {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'markdown' | 'number' | 'bool' | 'date' | 'select' | 'multi' | 'lines' | 'image' | 'file' | 'repeater' | 'seo' | 'slug' | 'offers';
  options?: Opt[];
  fields?: Field[];
  hint?: string;
  wide?: boolean;
  /** Для seo: откуда брать значения по умолчанию */
  fallback?: { title: string; description: string; url: string };
};

export type Prices = Record<string, { name: string; price: number | null }>;

const translit: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
export const slugify = (s: string) => s.toLowerCase().split('').map(ch => translit[ch] ?? ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

async function uploadFile(file: File): Promise<string> {
  // Фото уменьшаем в браузере до 1600 px — быстрее загрузка и страница
  let f = file;
  if (file.type.startsWith('image/') && file.type !== 'image/svg+xml') {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise<Blob>(r => cv.toBlob(b => r(b!), 'image/webp', 0.84));
    f = new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
  }
  const name = `cms/${Date.now()}-${f.name.replace(/[^\w.-]+/g, '_')}`;
  try {
    const { upload } = await import('@vercel/blob/client');
    const r = await upload(name, f, { access: 'public', handleUploadUrl: '/api/admin/upload/' });
    return r.url;
  } catch {
    const fd = new FormData(); fd.append('file', f);
    const r = await fetch('/api/admin/upload/', { method: 'POST', body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Ошибка загрузки');
    return j.url;
  }
}

function Upload({ value, onChange, accept, image }: { value: string; onChange: (v: string) => void; accept: string; image?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div className="cms-upload">
      {image && value && /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt="" />}
      <div>
        <input value={value || ''} onChange={e => onChange(e.target.value)} placeholder={image ? 'Ссылка на изображение' : 'Ссылка на файл'} />
        <div className="cms-row">
          <button type="button" className="cms-btn" disabled={busy} onClick={() => ref.current?.click()}>{busy ? 'Загрузка…' : image ? 'Загрузить фото' : 'Загрузить файл'}</button>
          {value && <a className="cms-btn ghost" href={value} target="_blank" rel="noreferrer">Открыть</a>}
          {value && <button type="button" className="cms-btn ghost" onClick={() => onChange('')}>Убрать</button>}
        </div>
        {err && <p className="cms-error">{err}</p>}
      </div>
      <input ref={ref} type="file" accept={accept} hidden onChange={async e => {
        const f = e.target.files?.[0]; if (!f) return;
        setBusy(true); setErr('');
        try { onChange(await uploadFile(f)); } catch (x) { setErr((x as Error).message); }
        setBusy(false); e.target.value = '';
      }} />
    </div>
  );
}

function Counter({ n, min, max }: { n: number; min: number; max: number }) {
  return <small className={`cms-counter ${n === 0 ? '' : n < min || n > max ? 'warn' : 'ok'}`}>{n} симв. · рекомендуется {min}–{max}</small>;
}

function SeoField({ value, onChange, fallback }: { value: { title?: string; description?: string }; onChange: (v: object) => void; fallback?: Field['fallback'] }) {
  const v = value || {};
  const title = v.title || fallback?.title || '';
  const desc = v.description || fallback?.description || '';
  return (
    <div className="cms-seo">
      <label>SEO-заголовок (title)<input value={v.title || ''} placeholder={fallback?.title} onChange={e => onChange({ ...v, title: e.target.value })} /><Counter n={title.length} min={30} max={70} /></label>
      <label>SEO-описание (description)<textarea rows={3} value={v.description || ''} placeholder={fallback?.description} onChange={e => onChange({ ...v, description: e.target.value })} /><Counter n={desc.length} min={110} max={170} /></label>
      <div className="cms-serp">
        <small>Как страница может выглядеть в поиске</small>
        <span className="serp-url">{fallback?.url}</span>
        <b>{title.length > 70 ? title.slice(0, 68) + '…' : title}</b>
        <p>{desc.length > 170 ? desc.slice(0, 168) + '…' : desc}</p>
      </div>
    </div>
  );
}

function Offers({ value, onChange, prices }: { value: { name: string; code?: string; price?: number; note?: string }[]; onChange: (v: unknown) => void; prices?: Prices }) {
  const list = value || [];
  const set = (i: number, patch: object) => onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="cms-offers">
      <div className="cms-offers-head"><span>Название на странице</span><span>Код прейскуранта</span><span>Цена, ₽</span><span /></div>
      {list.map((o, i) => {
        const p = o.code ? prices?.[o.code] : undefined;
        return (
          <div key={i} className="cms-offers-row">
            <input value={o.name} onChange={e => set(i, { name: e.target.value })} />
            <input value={o.code || ''} placeholder="напр. 3.0638" onChange={e => { const code = e.target.value.trim(); const hit = prices?.[code]; set(i, { code, ...(hit && !o.name ? { name: hit.name } : {}) }); }} title={p ? p.name : o.code ? 'Код не найден в прейскуранте' : ''} className={o.code && !p ? 'warn' : ''} />
            {p ? <span className="cms-price-linked" title="Цена берётся из прейскуранта">{p.price ?? '—'} <small>из прайса</small></span>
              : <input type="number" value={o.price ?? ''} placeholder="цена" onChange={e => set(i, { price: e.target.value ? Number(e.target.value) : undefined })} />}
            <span className="cms-row">
              <button type="button" className="cms-icon" onClick={() => i > 0 && onChange(list.map((x, j) => (j === i - 1 ? list[i] : j === i ? list[i - 1] : x)))} title="Выше">↑</button>
              <button type="button" className="cms-icon" onClick={() => onChange(list.filter((_, j) => j !== i))} title="Удалить">×</button>
            </span>
          </div>
        );
      })}
      <button type="button" className="cms-btn" onClick={() => onChange([...list, { name: '', code: '' }])}>+ Добавить позицию</button>
      <p className="cms-hint">Укажите код из прейскуранта — цена будет обновляться автоматически при изменении прайса. Без кода можно ввести цену вручную.</p>
    </div>
  );
}

export function FieldInput({ f, value, onChange, prices }: { f: Field; value: unknown; onChange: (v: unknown) => void; prices?: Prices }) {
  const v = value as never;
  switch (f.type) {
    case 'text': return <input value={(v as string) ?? ''} onChange={e => onChange(e.target.value)} />;
    case 'slug': return <div className="cms-row"><input value={(v as string) ?? ''} onChange={e => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} /></div>;
    case 'number': return <input type="number" value={(v as number) ?? ''} onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />;
    case 'date': return <input type="date" value={(v as string) ?? ''} onChange={e => onChange(e.target.value)} />;
    case 'textarea': return <textarea rows={3} value={(v as string) ?? ''} onChange={e => onChange(e.target.value)} />;
    case 'markdown': return <textarea className="cms-md" rows={14} value={(v as string) ?? ''} onChange={e => onChange(e.target.value)} />;
    case 'bool': return <label className="cms-switch"><input type="checkbox" checked={!!v} onChange={e => onChange(e.target.checked)} /><span>{f.hint || 'Да'}</span></label>;
    case 'select': return <select value={(v as string) ?? ''} onChange={e => onChange(e.target.value)}><option value="">—</option>{f.options!.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    case 'multi': {
      const arr: string[] = (v as string[]) || [];
      return <div className="cms-multi">{f.options!.map(o => (
        <label key={o.value}><input type="checkbox" checked={arr.includes(o.value)} onChange={e => onChange(e.target.checked ? [...arr, o.value] : arr.filter(x => x !== o.value))} />{o.label}</label>
      ))}</div>;
    }
    case 'lines': return <textarea rows={6} value={((v as string[]) || []).join('\n')} onChange={e => onChange(e.target.value.split('\n'))} onBlur={e => onChange(e.target.value.split('\n').map(s => s.trim()).filter(Boolean))} />;
    case 'image': return <Upload value={v} onChange={onChange} accept="image/*" image />;
    case 'file': return <Upload value={v} onChange={onChange} accept="application/pdf,image/*" />;
    case 'seo': return <SeoField value={v} onChange={onChange} fallback={f.fallback} />;
    case 'offers': return <Offers value={v} onChange={onChange} prices={prices} />;
    case 'repeater': {
      const list: Record<string, unknown>[] = (v as Record<string, unknown>[]) || [];
      const set = (i: number, k: string, x: unknown) => onChange(list.map((it, j) => (j === i ? { ...it, [k]: x } : it)));
      return (
        <div className="cms-repeater">
          {list.map((it, i) => (
            <div key={i} className="cms-repeater-item">
              <div className="cms-repeater-fields">
                {f.fields!.map(sf => <label key={sf.key} className={sf.wide ? 'wide' : ''}>{sf.label}<FieldInput f={sf} value={it[sf.key]} onChange={x => set(i, sf.key, x)} /></label>)}
              </div>
              <div className="cms-row">
                <button type="button" className="cms-icon" title="Выше" onClick={() => i > 0 && onChange(list.map((x, j) => (j === i - 1 ? list[i] : j === i ? list[i - 1] : x)))}>↑</button>
                <button type="button" className="cms-icon" title="Удалить" onClick={() => onChange(list.filter((_, j) => j !== i))}>×</button>
              </div>
            </div>
          ))}
          <button type="button" className="cms-btn" onClick={() => onChange([...list, Object.fromEntries(f.fields!.map(sf => [sf.key, '']))])}>+ Добавить</button>
        </div>
      );
    }
  }
}

export function FieldRow({ f, value, onChange, prices }: { f: Field; value: unknown; onChange: (v: unknown) => void; prices?: Prices }) {
  return (
    <div className={`cms-field${f.wide || ['markdown', 'repeater', 'seo', 'offers', 'multi', 'lines'].includes(f.type) ? ' wide' : ''}`}>
      <span className="cms-label">{f.label}</span>
      <FieldInput f={f} value={value} onChange={onChange} prices={prices} />
      {f.hint && f.type !== 'bool' && <small className="cms-hint">{f.hint}</small>}
    </div>
  );
}
