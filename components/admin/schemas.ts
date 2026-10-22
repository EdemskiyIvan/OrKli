import type { Field, Opt } from './Fields';

export interface Ctx { services: Opt[]; directions: Opt[]; doctors: Opt[]; siteUrl: string }
type Item = Record<string, unknown> & { slug?: string; parent?: string; name?: string; title?: string; lead?: string; seo?: object };

const ICONS: Opt[] = ['gastro', 'urology', 'surgery', 'cardio', 'therapy', 'gyn', 'derm', 'endo', 'onco', 'lab', 'uzi', 'func', 'check', 'proc', 'lor']
  .map(v => ({ value: v, label: v }));

const seo = (title: string, description: string, url: string): Field => ({ key: 'seo', label: 'SEO', type: 'seo', fallback: { title, description, url } });

export const schemas: Record<string, (it: Item, c: Ctx) => Field[]> = {
  services: (it, c) => [
    { key: 'name', label: 'Название', type: 'text' },
    { key: 'slug', label: 'Адрес страницы (slug)', type: 'slug', hint: 'Латиница и дефисы. Меняйте осторожно: изменится URL страницы.' },
    { key: 'parent', label: 'Входит в направление', type: 'select', options: c.directions.filter(d => d.value !== it.slug), hint: 'Пусто — это самостоятельное направление. Иначе — отдельная процедура внутри направления.' },
    { key: 'kind', label: 'Тип', type: 'select', options: [{ value: 'direction', label: 'Направление / консультации' }, { value: 'diagnostics', label: 'Диагностика (выводится в блоке «Диагностика»)' }, { value: 'procedure', label: 'Процедура / лечение' }] },
    { key: 'icon', label: 'Иконка', type: 'select', options: ICONS },
    { key: 'order', label: 'Порядок вывода', type: 'number' },
    { key: 'popular', label: 'Популярная услуга', type: 'bool', hint: 'Показывать в блоке «Популярные услуги» на главной' },
    { key: 'hidden', label: 'Скрыть с сайта', type: 'bool', hint: 'Скрыто (страница недоступна)' },
    { key: 'short', label: 'Короткое описание (на карточке)', type: 'text', wide: true },
    { key: 'h1', label: 'Заголовок H1', type: 'text', wide: true, hint: 'Например: «Гастроэнтеролог в Санкт-Петербурге». Один H1 на страницу.' },
    { key: 'lead', label: 'Подзаголовок на первом экране', type: 'textarea', wide: true },
    { key: 'body', label: 'Основной текст (SEO)', type: 'markdown', hint: 'Рекомендуется 2500–5000 знаков. Абзацы — через пустую строку; «## Заголовок» — подзаголовок H2; «- пункт» — список; **жирный**; [текст](/ссылка/).' },
    { key: 'symptoms', label: 'Когда обращаться (по одному в строке)', type: 'lines' },
    { key: 'prep', label: 'Подготовка', type: 'textarea', wide: true },
    { key: 'offers', label: 'Цены на странице', type: 'offers' },
    { key: 'steps', label: 'Как проходит приём', type: 'repeater', fields: [{ key: 'title', label: 'Шаг', type: 'text' }, { key: 'text', label: 'Описание', type: 'textarea', wide: true }] },
    { key: 'faq', label: 'Частые вопросы (FAQ, размечаются для поиска)', type: 'repeater', fields: [{ key: 'q', label: 'Вопрос', type: 'text', wide: true }, { key: 'a', label: 'Ответ', type: 'textarea', wide: true }] },
    { key: 'keywords', label: 'Ключевые слова и синонимы для поиска по сайту', type: 'textarea', wide: true, hint: 'Через запятую. Используются во внутреннем поиске каталога, не в meta keywords.' },
    { key: 'updated', label: 'Дата обновления материала', type: 'date' },
    seo(`${it.name || ''} в Санкт-Петербурге — клиника ОрКли`, String(it.lead || ''), `${c.siteUrl}/services/${it.parent ? it.parent + '/' : ''}${it.slug || ''}/`),
  ],
  doctors: (it, c) => [
    { key: 'name', label: 'ФИО', type: 'text' },
    { key: 'slug', label: 'Адрес страницы (slug)', type: 'slug' },
    { key: 'position', label: 'Должность / специализация', type: 'text', wide: true },
    { key: 'degree', label: 'Учёная степень, звание', type: 'text' },
    { key: 'experience', label: 'Стаж', type: 'text', hint: 'Например: «25 лет»' },
    { key: 'photo', label: 'Фото (вертикальное 4:5)', type: 'image' },
    { key: 'group', label: 'Раздел', type: 'select', options: [{ value: 'doctor', label: 'Врачи' }, { value: 'staff', label: 'Администрация и персонал' }] },
    { key: 'order', label: 'Порядок вывода', type: 'number' },
    { key: 'hidden', label: 'Скрыть с сайта', type: 'bool', hint: 'Скрыт' },
    { key: 'bio', label: 'О специалисте', type: 'markdown' },
    { key: 'education', label: 'Образование и повышение квалификации', type: 'markdown' },
    { key: 'schedule', label: 'Расписание приёма', type: 'text', wide: true, hint: 'Например: «Пн, Ср, Пт — 10:00–16:00»' },
    { key: 'services', label: 'Связанные услуги (врач выводится на их страницах)', type: 'multi', options: c.services },
    seo(`${it.name || ''} — клиника ОрКли`, '', `${c.siteUrl}/doctors/${it.slug || ''}/`),
  ],
  promos: (it, c) => [
    { key: 'title', label: 'Название', type: 'text' },
    { key: 'slug', label: 'Адрес страницы (slug)', type: 'slug' },
    { key: 'tag', label: 'Метка', type: 'text' },
    { key: 'service', label: 'Направление', type: 'select', options: c.directions },
    { key: 'until', label: 'Действует до', type: 'date' },
    { key: 'price', label: 'Стоимость (текст)', type: 'text', hint: 'Если пусто — «уточняется у администратора»' },
    { key: 'hidden', label: 'Скрыть', type: 'bool', hint: 'Скрыта' },
    { key: 'lead', label: 'Описание', type: 'textarea', wide: true },
    { key: 'includes', label: 'Что входит (по строке)', type: 'lines' },
    { key: 'forWhom', label: 'Кому подойдёт (по строке)', type: 'lines' },
    { key: 'note', label: 'Важно / условия', type: 'textarea', wide: true },
    seo(`${it.title || ''} — акция клиники ОрКли`, String(it.lead || ''), `${c.siteUrl}/promo/${it.slug || ''}/`),
  ],
  articles: (it, c) => [
    { key: 'title', label: 'Заголовок', type: 'text', wide: true },
    { key: 'slug', label: 'Адрес страницы (slug)', type: 'slug' },
    { key: 'category', label: 'Рубрика', type: 'text' },
    { key: 'service', label: 'Связанная услуга', type: 'select', options: c.services },
    { key: 'date', label: 'Дата публикации', type: 'date' },
    { key: 'updated', label: 'Дата обновления', type: 'date' },
    { key: 'read', label: 'Время чтения, мин', type: 'number' },
    { key: 'author', label: 'Автор', type: 'select', options: c.doctors },
    { key: 'reviewer', label: 'Проверяющий эксперт', type: 'select', options: c.doctors, hint: 'Требование ТЗ к медицинским материалам: автор/проверяющий эксперт' },
    { key: 'hidden', label: 'Скрыть', type: 'bool', hint: 'Черновик (скрыта)' },
    { key: 'lead', label: 'Анонс', type: 'textarea', wide: true },
    { key: 'body', label: 'Текст статьи', type: 'markdown' },
    seo(`${it.title || ''} — блог клиники ОрКли`, String(it.lead || ''), `${c.siteUrl}/blog/${it.slug || ''}/`),
  ],
  documents: () => [
    { key: 'title', label: 'Название', type: 'text', wide: true },
    { key: 'slug', label: 'Адрес страницы (slug)', type: 'slug' },
    { key: 'order', label: 'Порядок', type: 'number' },
    { key: 'hidden', label: 'Скрыть', type: 'bool', hint: 'Скрыт' },
    { key: 'description', label: 'Краткое описание', type: 'textarea', wide: true },
    { key: 'file', label: 'Файл (PDF или скан)', type: 'file' },
    { key: 'body', label: 'Текст документа на странице', type: 'markdown' },
  ],
};

export const titleOf = (it: Item) => String(it.name || it.title || it.slug || 'Без названия');
