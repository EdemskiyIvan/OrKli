import type { Metadata } from 'next';
import { getContent } from '@/lib/store';
import { telHref } from '@/lib/site';
import { InnerHero, Eyebrow, Md, AppointmentBand } from '@/components/Blocks';
import { MapEmbed } from '@/components/MapEmbed';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'contacts')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/contacts/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function ContactsPage() {
  const c = await getContent();
  const s = c.settings;
  return (
    <>
      <InnerHero c={c} crumbs={[['Контакты', '/contacts/']]} eyebrow="Контакты" title={<>Контакты клиники<br /><em>ОрКли</em></>} lead="Запишитесь на приём, уточните стоимость услуги или постройте маршрут до клиники.">
        <div className="service-hero-actions">
          <a className="button" href={telHref(s.phone)} data-goal="phone_click">Позвонить <span>→</span></a>
          <a className="text-button light-text" href={s.yandexMapUrl} target="_blank" rel="noreferrer" data-goal="map_click">Построить маршрут <span>↗</span></a>
          <button className="text-button light-text js-appointment" type="button">Записаться <span>→</span></button>
        </div>
      </InnerHero>

      <section className="inner-section">
        <div className="container contacts-grid">
          <article><b>Адрес</b><p>{s.address}<br />{s.addressNote}<br />м. «{s.metro}»</p></article>
          <article><b>Телефоны</b><p><a href={telHref(s.phone)}>{s.phone}</a>{s.phone2 && <><br /><a href={telHref(s.phone2)}>{s.phone2}</a></>}{s.fax && <><br /><small>Факс: {s.fax}</small></>}</p></article>
          <article><b>E-mail</b><p><a href={`mailto:${s.email}`}>{s.email}</a></p>{(s.telegram || s.max) && <p className="contact-messengers">{s.max && <a href={s.max} target="_blank" rel="noreferrer" data-goal="max_click">Написать в MAX</a>}{s.telegram && <a href={s.telegram} target="_blank" rel="noreferrer" data-goal="telegram_click">Telegram</a>}</p>}</article>
          <article><b>Режим работы</b><p>{s.hours.map(h => <span key={h.days}>{h.days}: {h.time}<br /></span>)}</p>{s.hoursNote && <small>{s.hoursNote}</small>}</article>
        </div>
      </section>

      <section className="inner-section pale">
        <div className="container">
          <div className="section-heading"><div><Eyebrow>Карта</Eyebrow><h2>Клиника на<br /><em>Васильевском острове</em></h2></div><p>Клиника находится на Васильевском острове. Используйте карту, чтобы построить удобный маршрут.</p></div>
          <MapEmbed s={s} height={460} />
          <div className="map-links">
            <a href={s.yandexMapUrl} target="_blank" rel="noreferrer" data-goal="map_click">Яндекс Карты ↗</a>
            {s.twoGisUrl && <a href={s.twoGisUrl} target="_blank" rel="noreferrer" data-goal="map_click">2ГИС ↗</a>}
            {s.googleMapUrl && <a href={s.googleMapUrl} target="_blank" rel="noreferrer" data-goal="map_click">Google Maps ↗</a>}
          </div>
        </div>
      </section>

      <section className="inner-section">
        <div className="container two-col">
          <div><Eyebrow>Как добраться</Eyebrow><h2>Дорога<br /><em>до клиники</em></h2></div>
          <Md className="article-body" text={s.howToGet} />
        </div>
      </section>

      <section className="inner-section pale">
        <div className="container two-col">
          <div><Eyebrow>Реквизиты</Eyebrow><h2>Юридическая<br /><em>информация</em></h2></div>
          <div className="inner-list">
            <span>{s.legalName}</span>
            <span>ИНН {s.inn}{s.ogrn ? `, ОГРН ${s.ogrn}` : ''}</span>
            <span>{s.postalAddress}</span>
            <span>Лицензия {s.license}</span>
          </div>
        </div>
      </section>

      <AppointmentBand c={c} eyebrow="Обратная связь" title={<>Оставьте<br /><em>заявку</em></>} form="Контакты — обратная связь" />
    </>
  );
}
