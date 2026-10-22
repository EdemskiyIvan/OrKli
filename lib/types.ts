// Модель контента сайта. Всё, что здесь описано, редактируется в CMS (/admin).

export interface Seo {
  title?: string;
  description?: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Step {
  title: string;
  text: string;
}

/** Позиция цены в услуге. Если указан code — цена берётся из прайс-листа. */
export interface Offer {
  name: string;
  code?: string;
  price?: number;
  note?: string;
}

export interface Service {
  slug: string;
  /** slug родительского направления — для страниц вида /services/<parent>/<slug>/ */
  parent?: string;
  name: string;
  /** Короткая подпись на карточке */
  short: string;
  icon?: string;
  /** direction — направление в каталоге, diagnostics — ещё и в блоке «Диагностика» */
  kind: 'direction' | 'diagnostics' | 'procedure';
  popular?: boolean;
  h1?: string;
  lead: string;
  /** Основной SEO-текст: абзацы через пустую строку, «## » — подзаголовок, «- » — список */
  body: string;
  symptoms: string[];
  steps: Step[];
  prep: string;
  offers: Offer[];
  faq: Faq[];
  /** Синонимы и ключевые слова для поиска по каталогу */
  keywords?: string;
  hidden?: boolean;
  order: number;
  updated?: string;
  seo: Seo;
}

export interface Doctor {
  slug: string;
  name: string;
  position: string;
  degree?: string;
  experience?: string;
  photo?: string;
  bio: string;
  education?: string;
  schedule?: string;
  services: string[];
  group: 'doctor' | 'staff';
  hidden?: boolean;
  order: number;
  seo: Seo;
}

export interface PriceItem {
  code: string;
  name: string;
  price: number | null;
}

export interface PriceSection {
  num: string;
  title: string;
  items: PriceItem[];
}

export interface Promo {
  slug: string;
  title: string;
  tag: string;
  service: string;
  until: string;
  lead: string;
  includes: string[];
  forWhom: string[];
  note: string;
  price?: string;
  hidden?: boolean;
  seo: Seo;
}

export interface Article {
  slug: string;
  title: string;
  category: string;
  service: string;
  date: string;
  updated?: string;
  read: number;
  author?: string;
  reviewer?: string;
  lead: string;
  body: string;
  hidden?: boolean;
  seo: Seo;
}

export interface Doc {
  slug: string;
  title: string;
  description: string;
  /** Ссылка на PDF/скан (загружается в CMS) */
  file?: string;
  /** Текст документа прямо на сайте (если нет файла или в дополнение к нему) */
  body?: string;
  order: number;
  hidden?: boolean;
}

export interface Settings {
  siteName: string;
  legalName: string;
  siteUrl: string;
  indexing: boolean;
  phone: string;
  phone2: string;
  fax: string;
  email: string;
  address: string;
  addressNote: string;
  postalAddress: string;
  metro: string;
  howToGet: string;
  hours: { days: string; time: string }[];
  hoursNote: string;
  lat: number;
  lon: number;
  yandexMapUrl: string;
  twoGisUrl: string;
  googleMapUrl: string;
  inn: string;
  ogrn: string;
  license: string;
  vk: string;
  telegram: string;
  max: string;
  metrikaId: string;
  smartCaptchaKey: string;
  notifyEmails: string;
  telegramChatId: string;
  maxChatId: string;
  footerNote: string;
  disclaimer: string;
}

export interface HomeContent {
  heroEyebrow: string;
  heroTitle: string;
  heroText: string;
  heroImage: string;
  heroNote: string;
  aboutTitle: string;
  aboutLead: string;
  aboutText: string;
  aboutImage: string;
  facts: string[];
  advantages: { title: string; text: string }[];
}

export interface AboutContent {
  lead: string;
  body: string;
  principles: Step[];
  gallery: { src: string; alt: string }[];
  departments: { name: string; head: string }[];
}

export interface PageSeo {
  key: string;
  label: string;
  path: string;
  title: string;
  description: string;
}

export interface Content {
  settings: Settings;
  home: HomeContent;
  about: AboutContent;
  services: Service[];
  doctors: Doctor[];
  prices: { updated: string; note: string; pdf?: string; sections: PriceSection[] };
  promos: Promo[];
  articles: Article[];
  documents: Doc[];
  pages: PageSeo[];
}

export interface Lead {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  service?: string;
  question?: string;
  form: string;
  page: string;
  status: 'new' | 'done' | 'spam';
}
