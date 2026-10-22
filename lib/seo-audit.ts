import type { Content } from './types';
import { serviceUrl, visible, plain } from './site';

export interface Issue { level: 'error' | 'warn' | 'info'; where: string; href: string; edit: string; text: string }

/** Автоматическая SEO-проверка контента по требованиям ТЗ (раздел 9). */
export function audit(c: Content): Issue[] {
  const out: Issue[] = [];
  const s = c.settings;
  const add = (level: Issue['level'], where: string, href: string, edit: string, text: string) => out.push({ level, where, href, edit, text });

  if (!s.indexing) add('warn', 'Настройки', '/', '/admin/settings/', 'Индексация выключена (noindex). Включите после переноса сайта на основной домен.');
  if (/vercel\.app/.test(s.siteUrl)) add('info', 'Настройки', '/', '/admin/settings/', `Основной домен — ${s.siteUrl}. После подключения orkli.ru поменяйте домен: от него строятся canonical и sitemap.xml.`);
  if (!s.metrikaId) add('warn', 'Настройки', '/', '/admin/settings/', 'Не подключена Яндекс Метрика (цели: отправка форм, клики по телефону, маршрут, услуги).');
  if (!s.smartCaptchaKey) add('info', 'Настройки', '/', '/admin/settings/', 'Капча Yandex SmartCaptcha не подключена — работает базовая защита (ловушка для ботов и ограничение частоты).');
  if (!s.telegramChatId && !s.maxChatId && !s.notifyEmails) add('warn', 'Настройки', '/', '/admin/settings/', 'Не настроены уведомления о заявках (Telegram, MAX или e-mail). Заявки сохраняются в разделе «Заявки».');
  if (!s.ogrn) add('info', 'Настройки', '/contacts/', '/admin/settings/', 'Не указан ОГРН — рекомендуется для блока юридической информации.');

  const titles = new Map<string, string>();
  const check = (where: string, href: string, edit: string, title: string, desc: string) => {
    if (title.length > 70) add('warn', where, href, edit, `Title длиннее 70 символов (${title.length}).`);
    if (title.length < 25) add('warn', where, href, edit, `Слишком короткий title (${title.length}).`);
    if (!desc) add('error', where, href, edit, 'Нет meta description.');
    else if (desc.length < 100 || desc.length > 175) add('warn', where, href, edit, `Description ${desc.length} симв. — оптимально 110–170.`);
    if (titles.has(title)) add('error', where, href, edit, `Title совпадает со страницей «${titles.get(title)}».`);
    titles.set(title, where);
    if (!/Санкт-Петербург|СПб/i.test(title + desc)) add('info', where, href, edit, 'В title/description нет географии «Санкт-Петербург / СПб».');
  };

  for (const p of c.pages) check(p.label, p.path, '/admin/pages/', p.title, p.description);
  for (const x of visible(c.services)) {
    const where = `Услуга: ${x.name}`, href = serviceUrl(x), edit = '/admin/services/';
    check(where, href, edit, x.seo.title || `${x.name} в Санкт-Петербурге — клиника ОрКли`, x.seo.description || x.lead);
    const len = plain(x.body).length + x.symptoms.join(' ').length + x.prep.length + x.faq.map(f => f.q + f.a).join(' ').length;
    if (len < 2500) add('warn', where, href, edit, `Текст страницы ${len} знаков — по ТЗ 2500–5000.`);
    if (!x.faq.length) add('warn', where, href, edit, 'Нет FAQ (разметка FAQPage).');
    if (!x.offers.length) add('warn', where, href, edit, 'Нет цен на странице.');
    if (!c.doctors.some(d => !d.hidden && (d.services.includes(x.slug) || (x.parent && d.services.includes(x.parent))))) add('info', where, href, edit, 'К услуге не привязан ни один врач.');
  }
  for (const d of c.doctors) {
    const where = `Врач: ${d.name}`, href = `/doctors/${d.slug}/`, edit = '/admin/doctors/';
    if (d.hidden) { if (d.photo) add('info', where, href, edit, 'Карточка скрыта: заполните ФИО, должность и связанные услуги, затем снимите «Скрыть».'); continue; }
    if (!d.photo) add('warn', where, href, edit, 'Нет фотографии.');
    if (!d.experience && d.group === 'doctor') add('info', where, href, edit, 'Не указан стаж (по ТЗ: фото, ФИО, специализация, стаж).');
    if (!d.schedule && d.group === 'doctor') add('info', where, href, edit, 'Не указано расписание приёма.');
    if (d.group === 'doctor' && !d.services.length) add('warn', where, href, edit, 'Не привязан к услугам — не выводится на страницах услуг.');
  }
  for (const a of visible(c.articles)) {
    const where = `Статья: ${a.title}`, href = `/blog/${a.slug}/`, edit = '/admin/articles/';
    check(where, href, edit, a.seo.title || `${a.title} — блог клиники ОрКли`, a.seo.description || a.lead);
    if (!a.reviewer && !a.author) add('warn', where, href, edit, 'Не указан автор или проверяющий эксперт (требование к медицинским материалам).');
  }
  for (const p of visible(c.promos)) {
    if (p.until < new Date().toISOString().slice(0, 10)) add('warn', `Акция: ${p.title}`, `/promo/${p.slug}/`, '/admin/promos/', 'Срок акции истёк — скройте её или продлите.');
  }
  for (const d of visible(c.documents)) if (!d.file && !d.body) add('error', `Документ: ${d.title}`, `/documents/${d.slug}/`, '/admin/documents/', 'Нет ни файла, ни текста.');
  if (!c.documents.find(d => d.slug === 'licenziya')?.file) add('info', 'Документ: Лицензия', '/documents/licenziya/', '/admin/documents/', 'Загрузите скан лицензии (PDF) — сейчас на странице только текст.');
  if (!c.prices.pdf) add('info', 'Цены', '/prices/', '/admin/prices/', 'Можно загрузить PDF прейскуранта для скачивания.');
  return out;
}
