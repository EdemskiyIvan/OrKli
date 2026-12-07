'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    smartCaptcha?: { render: (el: HTMLElement, o: object) => number; execute: (id: number) => void; reset: (id: number) => void };
    ym?: (...a: unknown[]) => void;
    __ym?: number;
  }
}

export function goal(name: string) {
  try { if (window.ym && window.__ym) window.ym(window.__ym, 'reachGoal', name); } catch { /* метрика не обязательна */ }
}

function formatPhone(v: string) {
  let d = v.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (!d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);
  const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
  let out = '+7';
  if (p[0]) out += ` (${p[0]}`;
  if (p[0].length === 3) out += ')';
  if (p[1]) out += ` ${p[1]}`;
  if (p[2]) out += `-${p[2]}`;
  if (p[3]) out += `-${p[3]}`;
  return out;
}

let captchaScript: Promise<void> | null = null;
const loadCaptcha = () =>
  (captchaScript ??= new Promise<void>((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://smartcaptcha.yandexcloud.net/captcha.js';
    s.async = true; s.onload = () => res(); s.onerror = () => rej();
    document.head.appendChild(s);
  }));

type Variant = 'contact' | 'modal' | 'inner';

export function LeadForm({ variant, form, title, text, services = [], defaultService = '', withQuestion = true, captchaKey = '' }: {
  variant: Variant; form: string; title?: string; text?: string;
  services?: { slug: string; name: string }[]; defaultService?: string; withQuestion?: boolean; captchaKey?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [phone, setPhone] = useState('');
  const started = useRef(Date.now());
  const capRef = useRef<HTMLDivElement>(null);
  const widget = useRef<number | null>(null);
  const resolver = useRef<((t: string) => void) | null>(null);

  useEffect(() => {
    if (!captchaKey || !capRef.current) return;
    let alive = true;
    loadCaptcha().then(() => {
      if (!alive || !window.smartCaptcha || !capRef.current) return;
      widget.current = window.smartCaptcha.render(capRef.current, {
        sitekey: captchaKey, invisible: true, hideShield: true, hl: 'ru',
        test: new URLSearchParams(location.search).has('captcha-test'), // показать задание для проверки
        callback: (token: string) => resolver.current?.(token),
      });
    }).catch(() => { /* без капчи форма всё равно защищена ловушкой и проверкой времени */ });
    return () => { alive = false; };
  }, [captchaKey]);

  const getToken = () => new Promise<string>(res => {
    if (widget.current == null || !window.smartCaptcha) return res('');
    resolver.current = res;
    window.smartCaptcha.execute(widget.current);
    setTimeout(() => res(''), 15000);
  });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    if (!el.reportValidity()) return;
    const fd = new FormData(el);
    if (String(fd.get('phone')).replace(/\D/g, '').length < 11) { setStatus('error'); setMsg('Проверьте номер телефона — нужно 11 цифр.'); return; }
    setStatus('sending'); setMsg('');
    const token = captchaKey ? await getToken() : '';
    try {
      const res = await fetch('/api/lead/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(fd), form, page: location.pathname, t: Date.now() - started.current, token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Не удалось отправить заявку');
      setStatus('ok'); setMsg('Спасибо! Администратор свяжется с вами для уточнения деталей.');
      goal('form_submit');
      el.reset(); setPhone('');
      if (widget.current != null) window.smartCaptcha?.reset(widget.current);
    } catch (err) {
      setStatus('error'); setMsg(`${(err as Error).message}. Позвоните нам: +7 (812) 321-08-12.`);
    }
  }

  const cls = variant === 'contact' ? 'contact-form' : variant === 'modal' ? 'modal-form' : 'inner-form';
  return (
    <form className={`${cls} js-form`} onSubmit={submit} noValidate={false} id={variant === 'inner' ? 'appointment-form' : undefined}>
      {variant === 'contact' && title && <p className="form-title">{title}</p>}
      {variant === 'inner' && <><h3>{title || 'Запись на приём'}</h3><p>{text || 'Оставьте заявку — администратор свяжется с вами и поможет подобрать удобное время.'}</p></>}
      <label>Ваше имя<input name="name" type="text" autoComplete="name" placeholder="Как к вам обращаться" required maxLength={80} /></label>
      <label>Телефон<input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+7 (___) ___-__-__" required value={phone} onChange={e => setPhone(formatPhone(e.target.value))} /></label>
      {services.length > 0 && (
        <label>Услуга
          <select name="service" defaultValue={defaultService}>
            <option value="">Не знаю, нужна помощь с выбором</option>
            {services.map(s => <option key={s.slug} value={s.name}>{s.name}</option>)}
          </select>
        </label>
      )}
      {withQuestion && <label>{services.length ? 'Комментарий' : 'Услуга или вопрос'}<textarea name="question" rows={3} maxLength={1000} placeholder={services.length ? 'Удобное время, вопрос врачу' : 'Например, консультация кардиолога'}></textarea></label>}
      <label className="hp" aria-hidden="true">Сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div ref={capRef} className="captcha-slot" />
      <button className="button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Отправляем…' : 'Отправить заявку'} <span aria-hidden="true">↗</span></button>
      <label className="consent"><input type="checkbox" required /><span>Я согласен(а) на <a href="/documents/soglasie/" target="_blank">обработку персональных данных</a> и ознакомлен(а) с <a href="/documents/politika-konfidencialnosti/" target="_blank">политикой конфиденциальности</a>.{captchaKey && <> Форма защищена Yandex SmartCaptcha, <a href="https://yandex.ru/legal/smartcaptcha_notice/" target="_blank" rel="noopener">условия обработки данных</a>.</>}</span></label>
      <p className={`form-feedback${status === 'error' ? ' is-error' : ''}`} role="status">{msg}</p>
    </form>
  );
}
