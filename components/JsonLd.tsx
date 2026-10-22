import type { Content, Service, Doctor, Faq } from '@/lib/types';
import { absUrl, directions, plain, priceIndex, offerPrice, serviceUrl } from '@/lib/site';

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

const DAYS: Record<string, string[]> = { 'Пн–Пт': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };

export function clinicLd(c: Content) {
  const s = c.settings;
  const hours = s.hours.flatMap(h => {
    const m = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(h.time);
    if (!m || !DAYS[h.days]) return [];
    return [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[h.days], opens: `${m[1].padStart(2, '0')}:${m[2]}`, closes: `${m[3].padStart(2, '0')}:${m[4]}` }];
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': absUrl(s, '/#clinic'),
    name: 'Клиника ОрКли',
    legalName: s.legalName,
    url: absUrl(s, '/'),
    logo: absUrl(s, '/brand/logo.png'),
    image: absUrl(s, '/img/clinic/01.webp'),
    telephone: s.phone,
    email: s.email,
    taxID: s.inn,
    address: { '@type': 'PostalAddress', streetAddress: 'Средний проспект, д. 48/27', addressLocality: 'Санкт-Петербург', postalCode: '199178', addressCountry: 'RU' },
    geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lon },
    openingHoursSpecification: hours,
    hasMap: s.yandexMapUrl,
    medicalSpecialty: directions(c).map(d => d.name),
    sameAs: [s.vk, s.telegram, s.max, s.yandexMapUrl, s.twoGisUrl].filter(Boolean),
  };
}

export function breadcrumbLd(c: Content, items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(c.settings, path) })),
  };
}

export function faqLd(faq: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
  };
}

export function serviceLd(c: Content, s: Service) {
  const idx = priceIndex(c);
  const offers = s.offers.map(o => ({ o, p: offerPrice(o, idx) })).filter(x => x.p != null);
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: s.h1 || s.name,
    url: absUrl(c.settings, serviceUrl(s)),
    description: s.seo.description || s.lead,
    lastReviewed: s.updated,
    about: { '@type': 'MedicalSpecialty', name: s.name },
    mainEntity: {
      '@type': 'MedicalProcedure',
      name: s.name,
      provider: { '@id': absUrl(c.settings, '/#clinic') },
      offers: offers.length ? {
        '@type': 'AggregateOffer', priceCurrency: 'RUB',
        lowPrice: Math.min(...offers.map(x => x.p!)), highPrice: Math.max(...offers.map(x => x.p!)), offerCount: offers.length,
      } : undefined,
    },
  };
}

export function physicianLd(c: Content, d: Doctor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: d.name,
    jobTitle: d.position,
    description: d.bio,
    image: d.photo ? (d.photo.startsWith('http') ? d.photo : absUrl(c.settings, d.photo)) : undefined,
    url: absUrl(c.settings, `/doctors/${d.slug}/`),
    worksFor: { '@id': absUrl(c.settings, '/#clinic') },
    medicalSpecialty: c.services.filter(s => d.services.includes(s.slug)).map(s => s.name),
    address: { '@type': 'PostalAddress', streetAddress: 'Средний проспект, д. 48/27', addressLocality: 'Санкт-Петербург', addressCountry: 'RU' },
  };
}
