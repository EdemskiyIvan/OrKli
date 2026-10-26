import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { getContentFresh, listLeads } from '@/lib/store';
import { audit } from '@/lib/seo-audit';
import { CollectionEditor, ObjectEditor, PagesSeoEditor } from '@/components/admin/Editors';
import { PricesEditor } from '@/components/admin/PricesEditor';
import { LeadsTable } from '@/components/admin/LeadsTable';
import type { Field, Prices } from '@/components/admin/Fields';

const TITLES: Record<string, string> = {
  leads: 'Заявки', services: 'Услуги и направления', doctors: 'Врачи и персонал', prices: 'Прейскурант', promos: 'Акции',
  articles: 'Блог', documents: 'Документы', home: 'Главная страница', about: 'О клинике', pages: 'SEO статичных страниц', seo: 'SEO-проверка', settings: 'Настройки сайта',
};

const SETTINGS: Field[] = [
  { key: 'phone', label: 'Основной телефон', type: 'text' },
  { key: 'phone2', label: 'Дополнительный телефон', type: 'text' },
  { key: 'fax', label: 'Факс', type: 'text' },
  { key: 'email', label: 'E-mail', type: 'text' },
  { key: 'address', label: 'Адрес', type: 'text', wide: true },
  { key: 'addressNote', label: 'Уточнение (вход)', type: 'text' },
  { key: 'metro', label: 'Метро', type: 'text' },
  { key: 'hours', label: 'Режим работы', type: 'repeater', fields: [{ key: 'days', label: 'Дни', type: 'text' }, { key: 'time', label: 'Время', type: 'text' }] },
  { key: 'hoursNote', label: 'Примечание к графику', type: 'text', wide: true },
  { key: 'howToGet', label: 'Как добраться', type: 'markdown' },
  { key: 'yandexMapUrl', label: 'Ссылка на карточку в Яндекс Картах', type: 'text', wide: true, hint: 'По ней строится карта на сайте и кнопка «Маршрут».' },
  { key: 'twoGisUrl', label: 'Ссылка 2ГИС', type: 'text', wide: true },
  { key: 'googleMapUrl', label: 'Ссылка Google Maps', type: 'text', wide: true },
  { key: 'lat', label: 'Широта', type: 'number' },
  { key: 'lon', label: 'Долгота', type: 'number' },
  { key: 'legalName', label: 'Юридическое лицо', type: 'text' },
  { key: 'inn', label: 'ИНН', type: 'text' },
  { key: 'ogrn', label: 'ОГРН', type: 'text' },
  { key: 'postalAddress', label: 'Юридический адрес', type: 'text', wide: true },
  { key: 'license', label: 'Лицензия', type: 'text', wide: true },
  { key: 'vk', label: 'ВКонтакте', type: 'text' },
  { key: 'telegram', label: 'Telegram (ссылка)', type: 'text' },
  { key: 'max', label: 'MAX (ссылка на чат/канал клиники)', type: 'text' },
  { key: 'siteUrl', label: 'Основной домен сайта', type: 'text', hint: 'Например https://orkli.ru — используется в canonical, sitemap.xml и микроразметке.' },
  { key: 'indexing', label: 'Индексация поисковиками', type: 'bool', hint: 'Разрешить индексацию (включайте на основном домене)' },
  { key: 'metrikaId', label: 'Номер счётчика Яндекс Метрики', type: 'text', hint: 'Только цифры. Цели: form_submit, phone_click, map_click, service_click, appointment_open.' },
  { key: 'smartCaptchaKey', label: 'Yandex SmartCaptcha — ключ клиента', type: 'text', hint: 'Серверный ключ задаётся в переменной окружения SMARTCAPTCHA_SERVER_KEY.' },
  { key: 'notifyEmails', label: 'E-mail для заявок (через запятую)', type: 'text', wide: true, hint: 'Нужен ключ RESEND_API_KEY в переменных окружения.' },
  { key: 'telegramChatId', label: 'Telegram: ID чата для заявок', type: 'text', hint: 'Бот: TELEGRAM_BOT_TOKEN в переменных окружения.' },
  { key: 'maxChatId', label: 'MAX: ID чата для заявок', type: 'text', hint: 'Бот MAX: MAX_BOT_TOKEN в переменных окружения. Для личного чата — u + ID пользователя.' },
  { key: 'disclaimer', label: 'Медицинское предупреждение', type: 'textarea', wide: true },
  { key: 'footerNote', label: 'Текст в подвале', type: 'textarea', wide: true },
];

const HOME: Field[] = [
  { key: 'heroEyebrow', label: 'Надзаголовок первого экрана', type: 'text', wide: true },
  { key: 'heroTitle', label: 'Заголовок H1', type: 'textarea', wide: true, hint: 'Перенос строки — новая строка; *текст в звёздочках* выделяется цветом.' },
  { key: 'heroText', label: 'Подзаголовок', type: 'textarea', wide: true },
  { key: 'heroImage', label: 'Фото первого экрана', type: 'image' },
  { key: 'heroNote', label: 'Плашка на фото', type: 'textarea' },
  { key: 'aboutTitle', label: 'Блок «О клинике»: заголовок', type: 'textarea' },
  { key: 'aboutImage', label: 'Блок «О клинике»: фото', type: 'image' },
  { key: 'aboutLead', label: 'Блок «О клинике»: лид', type: 'textarea', wide: true },
  { key: 'aboutText', label: 'Блок «О клинике»: текст', type: 'textarea', wide: true },
  { key: 'facts', label: 'Факты (по одному в строке)', type: 'lines' },
  { key: 'advantages', label: 'Преимущества (4 карточки)', type: 'repeater', fields: [{ key: 'title', label: 'Заголовок', type: 'text' }, { key: 'text', label: 'Текст', type: 'textarea', wide: true }] },
];

const ABOUT: Field[] = [
  { key: 'lead', label: 'Подзаголовок', type: 'textarea', wide: true },
  { key: 'body', label: 'Текст о клинике', type: 'markdown' },
  { key: 'principles', label: 'Принципы работы', type: 'repeater', fields: [{ key: 'title', label: 'Заголовок', type: 'text' }, { key: 'text', label: 'Текст', type: 'textarea', wide: true }] },
  { key: 'gallery', label: 'Фотогалерея', type: 'repeater', fields: [{ key: 'src', label: 'Фото', type: 'image', wide: true }, { key: 'alt', label: 'Подпись', type: 'text', wide: true }] },
  { key: 'departments', label: 'Отделения', type: 'repeater', fields: [{ key: 'name', label: 'Отделение', type: 'text' }, { key: 'head', label: 'Руководитель', type: 'text' }] },
];

const BLANK: Record<string, Record<string, unknown>> = {
  services: { name: 'Новая услуга', kind: 'direction', short: '', lead: '', body: '', symptoms: [], steps: [], prep: '', offers: [], faq: [], seo: {}, hidden: true, icon: 'therapy' },
  doctors: { name: 'Новый специалист', position: '', bio: '', services: [], group: 'doctor', seo: {}, hidden: true },
  promos: { title: 'Новая акция', tag: '', service: '', until: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10), lead: '', includes: [], forWhom: [], note: '', seo: {}, hidden: true },
  articles: { title: 'Новая статья', category: 'Полезно знать', service: '', date: new Date().toISOString().slice(0, 10), read: 4, lead: '', body: '', seo: {}, hidden: true },
  documents: { title: 'Новый документ', description: '', body: '', hidden: true },
};

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!TITLES[section]) notFound();
  await requireAuth(section === 'leads' ? 'leads' : 'admin');
  const c = await getContentFresh();
  const ctx = {
    services: c.services.map(s => ({ value: s.slug, label: s.parent ? `— ${s.name}` : s.name })),
    directions: c.services.filter(s => !s.parent).map(s => ({ value: s.slug, label: s.name })),
    doctors: c.doctors.filter(d => d.group === 'doctor').map(d => ({ value: d.slug, label: d.name })),
    siteUrl: c.settings.siteUrl.replace(/\/$/, ''),
  };
  const prices: Prices = {};
  for (const s of c.prices.sections) for (const i of s.items) prices[i.code] = { name: i.name, price: i.price };

  let body: React.ReactNode;
  if (section === 'leads') body = <LeadsTable leads={await listLeads()} />;
  else if (section === 'prices') body = <PricesEditor initial={c.prices} />;
  else if (section === 'settings') body = <ObjectEditor section="settings" initial={c.settings as never} fields={SETTINGS} />;
  else if (section === 'home') body = <ObjectEditor section="home" initial={c.home as never} fields={HOME} />;
  else if (section === 'about') body = <ObjectEditor section="about" initial={c.about as never} fields={ABOUT} />;
  else if (section === 'pages') body = <PagesSeoEditor initial={c.pages} siteUrl={ctx.siteUrl} />;
  else if (section === 'seo') {
    const issues = audit(c);
    const order = { error: 0, warn: 1, info: 2 };
    body = (
      <div className="cms-form solo">
        <p className="cms-hint">Проверка обновляется при каждом открытии. Ошибки: {issues.filter(i => i.level === 'error').length}, предупреждения: {issues.filter(i => i.level === 'warn').length}, рекомендации: {issues.filter(i => i.level === 'info').length}.</p>
        <p className="cms-hint">Уже настроено автоматически: ЧПУ, один H1 на страницу, canonical, sitemap.xml и robots.txt, хлебные крошки, микроразметка MedicalClinic, BreadcrumbList, FAQPage, Physician, MedicalWebPage с ценами, Open Graph, 301-редиректы со старых адресов orkli.ru, оптимизация изображений и lazy load.</p>
        <table className="cms-table">
          <thead><tr><th></th><th>Где</th><th>Что сделать</th><th></th></tr></thead>
          <tbody>{issues.sort((a, b) => order[a.level] - order[b.level]).map((i, n) => (
            <tr key={n} className={`lvl-${i.level}`}><td><span>{i.level === 'error' ? 'Ошибка' : i.level === 'warn' ? 'Важно' : 'Совет'}</span></td><td><a href={i.href} target="_blank" rel="noreferrer">{i.where}</a></td><td>{i.text}</td><td><Link href={i.edit}>Исправить →</Link></td></tr>
          ))}</tbody>
        </table>
      </div>
    );
  } else {
    const list = c[section as 'services' | 'doctors' | 'promos' | 'articles' | 'documents'] as unknown as Record<string, unknown>[];
    const sorted = section === 'services'
      ? [...list].sort((a, b) => {
          const pa = (a.parent as string) || (a.slug as string), pb = (b.parent as string) || (b.slug as string);
          const oa = (c.services.find(s => s.slug === pa)?.order ?? 0), ob = (c.services.find(s => s.slug === pb)?.order ?? 0);
          return oa - ob || Number(!!a.parent) - Number(!!b.parent) || (a.order as number) - (b.order as number);
        })
      : list;
    body = <CollectionEditor section={section} initial={sorted as never} ctx={ctx} prices={prices} blank={BLANK[section] as never} />;
  }

  return (
    <div className="cms-page">
      <h1>{TITLES[section]}</h1>
      {body}
    </div>
  );
}
