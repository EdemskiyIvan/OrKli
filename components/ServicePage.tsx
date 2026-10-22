import Link from 'next/link';
import type { Content, Service } from '@/lib/types';
import { childrenOf, doctorsFor, formatDate, priceFrom, priceIndex, rub, serviceUrl, telHref, visible } from '@/lib/site';
import { InnerHero, Eyebrow, Md, OfferTable, DoctorCard, Faqs, AppointmentBand, ArticleCard } from './Blocks';
import { JsonLd, faqLd, serviceLd } from './JsonLd';

export function ServicePage({ c, s }: { c: Content; s: Service }) {
  const idx = priceIndex(c);
  const parent = s.parent ? c.services.find(p => p.slug === s.parent) : undefined;
  const kids = childrenOf(c, s.slug);
  const siblings = parent ? childrenOf(c, parent.slug).filter(x => x.slug !== s.slug) : [];
  const docs = doctorsFor(c, s.slug).length ? doctorsFor(c, s.slug) : parent ? doctorsFor(c, parent.slug) : [];
  const articles = visible(c.articles).filter(a => a.service === s.slug || a.service === parent?.slug).slice(0, 3);
  const from = priceFrom(s, idx);
  const crumbs: [string, string][] = [['Услуги', '/services/'], ...(parent ? [[parent.name, serviceUrl(parent)] as [string, string]] : []), [s.name, serviceUrl(s)]];
  const bookName = parent?.name || s.name;
  const related = [...kids, ...siblings, ...(parent ? [parent] : [])];

  return (
    <>
      <JsonLd data={serviceLd(c, s)} />
      {s.faq.length > 0 && <JsonLd data={faqLd(s.faq)} />}
      <InnerHero c={c} className="service-hero" crumbs={crumbs} eyebrow={parent ? parent.name : 'Услуги клиники ОрКли'}
        title={<>{(s.h1 || s.name).replace(/ в Санкт-Петербурге$/, '')}<br /><em>в Санкт-Петербурге</em></>} lead={s.lead}>
        <div className="service-hero-actions">
          <button className="button js-appointment" type="button" data-service={bookName}>Записаться <span aria-hidden="true">↗</span></button>
          <a className="text-button light-text" href="#prices">Уточнить стоимость{from ? ` · от ${rub(from)}` : ''} <span aria-hidden="true">→</span></a>
          <a className="text-button light-text" href={telHref(c.settings.phone)} data-goal="phone_click">Позвонить <span aria-hidden="true">→</span></a>
        </div>
      </InnerHero>

      <section className="inner-section">
        <div className="container article-layout service-text">
          <article>
            <Eyebrow>О направлении</Eyebrow>
            <Md className="article-body" text={s.body} />
            {s.updated && <p className="legal-note">Материал обновлён {formatDate(s.updated)}. Информация носит справочный характер. Диагностику и лечение назначает врач на очном приёме.</p>}
          </article>
          <aside className="article-aside">
            <div>
              <span className="tag">Стоимость</span>
              <h3>{from ? `от ${rub(from)}` : 'Уточняйте у администратора'}</h3>
              <p>Точную стоимость администратор подтвердит при записи.</p>
              <a className="text-button" href="#prices">Все цены по направлению <span>→</span></a>
            </div>
            {related.length > 0 && (
              <div>
                <span className="tag">{kids.length ? 'Процедуры и исследования' : 'Смотрите также'}</span>
                <ul className="aside-links">{related.map(r => <li key={r.slug}><Link href={serviceUrl(r)}>{r.name}</Link></li>)}</ul>
              </div>
            )}
            <button className="button js-appointment" type="button" data-service={bookName}>Записаться на приём <span>↗</span></button>
          </aside>
        </div>
      </section>

      {s.symptoms.length > 0 && (
        <section className="inner-section pale">
          <div className="container two-col">
            <div>
              <Eyebrow>Когда обращаться</Eyebrow>
              <h2>Повод для<br /><em>консультации</em></h2>
              <p className="copy-muted">Записаться на приём стоит, если вас беспокоит что-то из списка. Точный объём обследования определяет врач после консультации.</p>
            </div>
            <ul className="symptom-list">{s.symptoms.map((x, i) => <li key={x}><b>{String(i + 1).padStart(2, '0')}</b><span>{x}</span></li>)}</ul>
          </div>
        </section>
      )}

      <section className="inner-section service-process">
        <div className="container">
          <Eyebrow>Как проходит приём</Eyebrow>
          <h2 className="process-title">Пять понятных<br /><em>шагов</em></h2>
          <div className={`process-grid${s.steps.length === 5 ? ' five' : ''}`}>
            {s.steps.map((st, i) => <article key={st.title}><b>{String(i + 1).padStart(2, '0')}</b><h3>{st.title}</h3><p>{st.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="inner-section pale prep-section">
        <div className="container prep-layout">
          <div>
            <Eyebrow>Подготовка</Eyebrow>
            <h2>Что важно знать<br /><em>до посещения</em></h2>
            <p>Если для услуги требуется подготовка, администратор или врач заранее сообщит рекомендации.</p>
          </div>
          <div className="prep-text"><p>{s.prep}</p>
            <div className="prep-cards">
              <article><span>01</span><b>Уточните детали при записи</b><p>Сообщите администратору цель визита и выбранную услугу.</p></article>
              <article><span>02</span><b>Возьмите документы</b><p>Паспорт, результаты исследований и рекомендации врачей.</p></article>
              <article><span>03</span><b>Задайте вопросы заранее</b><p>Если подготовка вызывает сомнения, позвоните администратору.</p></article>
            </div>
          </div>
        </div>
      </section>

      {docs.length > 0 && (
        <section className="inner-section doctors-page-section">
          <div className="container">
            <div className="section-heading">
              <div><Eyebrow>Врачи</Eyebrow><h2>Специалисты<br /><em>по направлению</em></h2></div>
              <p>Приём ведут специалисты клиники. Выберите врача или оставьте заявку — администратор подберёт удобное время.</p>
            </div>
            <div className="doctors-grid">{docs.slice(0, 6).map(d => <DoctorCard key={d.slug} d={d} c={c} />)}</div>
          </div>
        </section>
      )}

      <section className="inner-section price-section" id="prices">
        <div className="container">
          <div className="price-heading">
            <div><Eyebrow>Стоимость</Eyebrow><h2>Цены<br /><em>{s.name.toLowerCase()}</em></h2></div>
            <p>Стоимость услуги зависит от объёма консультации, диагностики и дополнительных процедур. Актуальную цену можно уточнить у администратора.</p>
          </div>
          <OfferTable c={c} offers={s.offers} />
          <div className="price-note"><span>Важно</span><p>Цены по прейскуранту клиники. Окончательная стоимость зависит от объёма услуги и подтверждается до посещения.</p><Link className="text-button" href="/prices/">Полный прейскурант <span>→</span></Link></div>
        </div>
      </section>

      {s.faq.length > 0 && (
        <section className="inner-section faq-section pale">
          <div className="container faq-layout">
            <div><Eyebrow>Частые вопросы</Eyebrow><h2>Ответы<br /><em>для пациента</em></h2><p className="copy-muted">Собрали короткие ответы, которые помогают подготовиться к записи.</p></div>
            <Faqs items={s.faq} />
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="inner-section">
          <div className="container">
            <div className="section-heading"><div><Eyebrow>Полезно знать</Eyebrow><h2>Статьи<br /><em>по теме</em></h2></div><Link className="text-button" href="/blog/">Все статьи <span>→</span></Link></div>
            <div className="article-grid">{articles.map(a => <ArticleCard key={a.slug} a={a} />)}</div>
          </div>
        </section>
      )}

      <AppointmentBand c={c} title={<>Запишитесь<br /><em>на приём</em></>} form={`Услуга: ${s.name}`} defaultService={bookName} />
    </>
  );
}
