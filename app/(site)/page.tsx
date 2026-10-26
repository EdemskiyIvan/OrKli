import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getContent } from '@/lib/store';
import { directions, doctorsFor, priceFrom, priceIndex, rub, serviceUrl, telHref, visible } from '@/lib/site';
import { T, Eyebrow, PromoCard, ArticleCard } from '@/components/Blocks';
import { DirectionIcon } from '@/components/icons';
import { LeadForm } from '@/components/LeadForm';
import { MapEmbed } from '@/components/MapEmbed';

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent();
  const p = pages.find(x => x.key === 'home')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/' }, openGraph: { title: p.title, description: p.description, url: '/' } };
}

const ADV = ['', ' aqua', ' dark', ''];
const ADV_ICON = ['building', 'pin', 'diagnostics', 'hand'];

export default async function Home() {
  const c = await getContent();
  const { home: h, settings: s } = c;
  const idx = priceIndex(c);
  const dirs = directions(c);
  const popular = dirs.filter(d => d.popular).slice(0, 4);
  const diag = ['laboratornaya-diagnostika', 'uzi', 'ekg-holter', 'medicinskie-obsledovaniya'].map(slug => c.services.find(x => x.slug === slug)).filter(x => x && !x.hidden);
  const team = visible(c.doctors).filter(d => d.group === 'doctor' && d.photo).sort((a, b) => a.order - b.order).slice(0, 6);
  const promos = visible(c.promos).slice(0, 2);
  const articles = visible(c.articles).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const docs = visible(c.documents).sort((a, b) => a.order - b.order);

  return (
    <>
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="container hero-layout">
          <div className="hero-copy">
            <Eyebrow>{h.heroEyebrow}</Eyebrow>
            <h1 id="hero-title"><T text={h.heroTitle} /></h1>
            <p className="hero-text">{h.heroText}</p>
            <div className="hero-buttons">
              <button className="button js-appointment" type="button">Записаться на приём <span aria-hidden="true">↗</span></button>
              <Link className="text-button" href="/services/">Выбрать услугу <span aria-hidden="true">→</span></Link>
              <a className="text-button" href={telHref(s.phone)} data-goal="phone_click">Позвонить <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div className="hero-image-wrap">
            <Image className="hero-image" src={h.heroImage} alt="Интерьер клиники ОрКли" fill priority sizes="(max-width: 760px) 100vw, 60vw" />
            <div className="hero-note">
              <span className="note-icon" aria-hidden="true">✦</span>
              <span><T text={h.heroNote} /></span>
            </div>
          </div>
        </div>
        <div className="container hero-foot">
          <Link href="/services/"><span>01</span><b>Выбрать направление</b><i>↓</i></Link>
          <Link href="/about/"><span>02</span><b>Узнать о клинике</b><i>↓</i></Link>
          <a href="#advantages"><span>03</span><b>Почему ОрКли</b><i>↓</i></a>
        </div>
      </section>

      <section className="directions section" id="services" aria-labelledby="directions-title">
        <div className="container">
          <div className="section-heading directions-heading">
            <div>
              <Eyebrow>Направления клиники</Eyebrow>
              <h2 id="directions-title">Выберите услугу,<br /><em>с которой хотите начать</em></h2>
            </div>
            <p>Выберите направление, чтобы узнать подробнее о приёме, диагностике, подготовке и стоимости услуги.</p>
          </div>
          <div className="directions-grid">
            {dirs.map((d, i) => (
              <Link key={d.slug} className={`direction-card${i === 0 ? ' featured' : ''}`} href={serviceUrl(d)}>
                <DirectionIcon name={d.icon} /><strong>{d.name}</strong><small>{d.short}</small><i>↗</i>
              </Link>
            ))}
            {dirs.length % 4 !== 0 && (
              <Link className="direction-card direction-all" href="/services/"><DirectionIcon name="check" /><strong>Все услуги и цены</strong><small>Каталог с поиском по названию</small><i>→</i></Link>
            )}
          </div>
          <div className="directions-footer">
            <p>Не уверены, к какому специалисту записаться?</p>
            <button className="link-button js-appointment" type="button">Поможем выбрать направление <span>→</span></button>
          </div>
        </div>
      </section>

      <section className="about section" id="about" aria-labelledby="about-title">
        <div className="container about-layout">
          <div className="about-aside">
            <Image src={h.aboutImage} alt="Процедурный кабинет клиники ОрКли" fill sizes="(max-width: 760px) 100vw, 45vw" />
            <p className="about-photo-label"><span>ОрКли</span>С 1998 года на Васильевском острове</p>
          </div>
          <div className="about-content">
            <h2 id="about-title"><T text={h.aboutTitle} /></h2>
            <p className="about-lead">{h.aboutLead}</p>
            <p>{h.aboutText}</p>
            <div className="facts">
              {h.facts.map((f, i) => <div key={i}><b>0{i + 1}</b><span><T text={f} /></span></div>)}
            </div>
            <Link className="text-button light-text" href="/about/">Подробнее о клинике <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="advantages section" id="advantages" aria-labelledby="advantages-title">
        <div className="container">
          <div className="section-heading advantages-heading">
            <div>
              <Eyebrow>ОрКли для пациентов</Eyebrow>
              <h2 id="advantages-title">Почему пациенты<br /><em>выбирают ОрКли</em></h2>
            </div>
            <p>Спокойно объясняем порядок приёма и помогаем пройти путь от выбора направления до записи.</p>
          </div>
          <div className="advantages-grid">
            {h.advantages.slice(0, 4).map((a, i) => (
              <article key={i} className={`advantage-card${ADV[i]}`}>
                <span className="advantage-number">0{i + 1}</span>
                <div className={`advantage-icon ${ADV_ICON[i]}`} aria-hidden="true"></div>
                <h3><T text={a.title} /></h3>
                <p>{a.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="popular-services section" aria-labelledby="popular-title">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>Популярные услуги</Eyebrow>
              <h2 id="popular-title">Начните с нужного<br /><em>направления</em></h2>
            </div>
            <p>Чаще всего пациенты обращаются к нам за консультациями специалистов, диагностикой, лабораторными исследованиями и процедурами.</p>
          </div>
          <div className="popular-grid">
            {popular.map((p, i) => {
              const from = priceFrom(p, idx);
              return (
                <div key={p.slug} className={`popular-card${i === 0 ? ' popular-card-teal' : i === 2 ? ' popular-card-aqua' : ''}`}>
                  <span>0{i + 1}</span>
                  <h3><Link href={serviceUrl(p)} className="stretched">{p.name}</Link></h3>
                  <p>{p.short}{from ? ` · от ${rub(from)}` : ''}</p>
                  <div className="popular-actions">
                    <b>Подробнее <i>→</i></b>
                    <button className="popular-book js-appointment" type="button" data-service={p.name}>Записаться</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="home-teaser section" aria-labelledby="promo-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <Eyebrow>Акции и предложения</Eyebrow>
                <h2 id="promo-title">Программы по<br /><em>специальным условиям</em></h2>
              </div>
              <p>Комплексные программы на консультации и диагностику. Состав, срок действия и условия — на странице каждой акции.</p>
            </div>
            <div className="promo-grid">{promos.map(p => <PromoCard key={p.slug} p={p} />)}</div>
            <p className="teaser-more"><Link className="text-button" href="/promo/">Все акции <span>→</span></Link></p>
          </div>
        </section>
      )}

      <section className="diagnostics section" aria-labelledby="diagnostics-title">
        <div className="container diagnostics-layout">
          <div className="diagnostics-copy">
            <Eyebrow light>Диагностика</Eyebrow>
            <h2 id="diagnostics-title">Исследования<br /><em>в одном месте</em></h2>
            <p>Диагностика помогает врачу получить больше информации о состоянии организма и подобрать дальнейшую тактику обследования или лечения.</p>
            <Link className="text-button light-text" href="/services/#diagnostics">Выбрать исследование <span>→</span></Link>
          </div>
          <div className="diagnostics-list">
            {diag.map((d, i) => {
              const from = priceFrom(d!, idx);
              return (
                <Link key={d!.slug} href={serviceUrl(d!)}>
                  <span className={`diagnostics-icon ${['tube', 'ultra', 'ecg', 'check'][i]}`} aria-hidden="true"></span>
                  <div><b>{d!.name}</b><small>{d!.short}{from ? ` · от ${rub(from)}` : ''}</small></div><i>↗</i>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="specialists section" aria-labelledby="specialists-title">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>Наши специалисты</Eyebrow>
              <h2 id="specialists-title">Познакомьтесь<br /><em>со специалистами</em></h2>
            </div>
            <p>В клинике ОрКли принимают специалисты по разным медицинским направлениям. Перед записью можно познакомиться с врачом и выбрать нужную специализацию.</p>
          </div>
          <div className="specialists-grid">
            {team.map((d, i) => {
              const svc = c.services.find(x => d.services.includes(x.slug) && !x.parent);
              return (
                <article key={d.slug} className="specialist-card">
                  <Link className="specialist-visual has-photo" href={`/doctors/${d.slug}/`} tabIndex={-1}>
                    {d.photo && <Image src={d.photo} alt={d.name} fill sizes="(max-width: 760px) 40vw, 400px" />}
                    <span>0{i + 1}</span><i aria-hidden="true">+</i>
                  </Link>
                  <div className="specialist-info">
                    <p>{svc?.name || d.position}</p>
                    <h3><Link href={`/doctors/${d.slug}/`}>{d.name}</Link></h3>
                    <small>{d.position}{d.degree ? `, ${d.degree.toLowerCase()}` : ''}</small>
                    <button className="link-button js-appointment" type="button" data-service={svc?.name || ''}>Записаться <span>→</span></button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="specialists-note"><Link className="text-button" href="/doctors/">Все врачи клиники <span>→</span></Link></p>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="home-teaser section" aria-labelledby="blog-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <Eyebrow>Блог</Eyebrow>
                <h2 id="blog-title">Полезно знать<br /><em>до визита к врачу</em></h2>
              </div>
              <p>Подготовка к исследованиям, понятные объяснения и советы специалистов — без сложных терминов.</p>
            </div>
            <div className="article-grid">{articles.map(a => <ArticleCard key={a.slug} a={a} />)}</div>
            <p className="teaser-more"><Link className="text-button" href="/blog/">Все статьи <span>→</span></Link></p>
          </div>
        </section>
      )}

      <section className="recording section" aria-labelledby="recording-title">
        <div className="container">
          <div className="recording-heading"><Eyebrow>Как записаться</Eyebrow><h2 id="recording-title">Понятный путь<br /><em>к приёму</em></h2></div>
          <ol className="recording-steps">
            <li><b>01</b><span className="step-icon choose" aria-hidden="true"></span><h3>Выберите услугу</h3><p>Перейдите в каталог и выберите нужное направление.</p></li>
            <li><b>02</b><span className="step-icon call" aria-hidden="true"></span><h3>Оставьте заявку<br />или позвоните</h3><p>Сообщите, что вас беспокоит, или выберите услугу.</p></li>
            <li><b>03</b><span className="step-icon calendar" aria-hidden="true"></span><h3>Администратор<br />уточнит детали</h3><p>Поможем подобрать направление и удобное время.</p></li>
            <li><b>04</b><span className="step-icon place" aria-hidden="true"></span><h3>Приходите<br />в клинику</h3><p>Приходите в назначенное время на Васильевском острове.</p></li>
          </ol>
          <button className="button js-appointment" type="button">Записаться на приём <span>↗</span></button>
        </div>
      </section>

      <section className="safety section" aria-labelledby="safety-title">
        <div className="container safety-layout">
          <div><Eyebrow>Документы и безопасность</Eyebrow><h2 id="safety-title">Важная информация<br /><em>для пациентов</em></h2></div>
          <div className="safety-copy">
            <p>Информация на сайте носит справочный характер. Диагностику, назначение и лечение определяет врач на очном приёме. Клиника работает по лицензии {s.license.split(',')[0]}.</p>
            <div className="safety-links">
              {docs.slice(0, 4).map(d => <Link key={d.slug} href={`/documents/${d.slug}/`}>{d.title} <span>→</span></Link>)}
            </div>
          </div>
        </div>
      </section>

      <section className="contact section" id="contacts" aria-labelledby="contact-title">
        <div className="container contact-layout">
          <div className="contact-copy">
            <Eyebrow light>Контакты и запись</Eyebrow>
            <h2 id="contact-title">Поможем выбрать<br /><em>направление</em></h2>
            <p>Клиника находится на Васильевском острове. Позвоните нам или оставьте заявку — администратор поможет выбрать направление и удобное время приёма.</p>
            <a className="contact-phone" href={telHref(s.phone)}>{s.phone}</a>
            {s.phone2 && <a className="contact-phone muted-phone" href={telHref(s.phone2)}>{s.phone2}</a>}
            <p className="contact-address">{s.address.replace('Санкт-Петербург, ', 'Санкт-Петербург, ')}<br />{s.addressNote}, м. «{s.metro}»<br />{s.hours.map(x => `${x.days}: ${x.time}`).join(' · ')}<br /><a href={`mailto:${s.email}`}>{s.email}</a></p>
            <div className="contact-actions">
              <a className="text-button light-text" href={s.yandexMapUrl} target="_blank" rel="noreferrer" data-goal="map_click">Построить маршрут <span>↗</span></a>
            </div>
          </div>
          <LeadForm variant="contact" form="Главная — блок «Контакты»" title="Оставьте заявку" captchaKey={s.smartCaptchaKey} />
        </div>
        <div className="container home-map"><MapEmbed s={s} /></div>
      </section>
    </>
  );
}
