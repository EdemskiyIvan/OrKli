import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getContent } from '@/lib/store';
import { directions, serviceUrl, visible } from '@/lib/site';
import { InnerHero, Eyebrow, Md, DoctorCard, AppointmentBand } from '@/components/Blocks';
import { DirectionIcon } from '@/components/icons';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'about')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/about/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function AboutPage() {
  const c = await getContent();
  const a = c.about;
  const team = visible(c.doctors).filter(d => d.group === 'doctor').sort((x, y) => x.order - y.order).slice(0, 6);
  const docs = visible(c.documents).sort((x, y) => x.order - y.order);
  return (
    <>
      <InnerHero c={c} className="about-hero" crumbs={[['О клинике', '/about/']]} eyebrow="О клинике" title={<>О клинике<br /><em>ОрКли</em></>} lead={a.lead}>
        <button className="button js-appointment" type="button">Записаться на приём <span>↗</span></button>
      </InnerHero>

      <section className="inner-section">
        <div className="container about-intro">
          <div>
            <Eyebrow>О клинике</Eyebrow>
            <h2>Медицинская помощь<br /><em>в понятном формате</em></h2>
            <div className="about-stats">
              <div><b>1998</b><span>год основания</span></div>
              <div><b>{directions(c).length}</b><span>направлений</span></div>
              <div><b>{visible(c.doctors).filter(d => d.group === 'doctor').length}</b><span>врачей</span></div>
            </div>
          </div>
          <Md className="article-body" text={a.body} />
        </div>
      </section>

      <section className="gallery-section" aria-label="Фотографии клиники">
        <div className="container gallery">
          {a.gallery.map((g, i) => (
            <figure key={g.src} className={i === 0 ? 'wide' : i === a.gallery.length - 1 && (a.gallery.length + 3) % 3 === 2 ? 'span2' : undefined}>
              <Image src={g.src} alt={g.alt} fill sizes="(max-width: 760px) 100vw, 33vw" />
              <figcaption>{g.alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="inner-section pale">
        <div className="container">
          <div className="section-heading"><div><Eyebrow>Подход к пациенту</Eyebrow><h2>Спокойный и понятный<br /><em>путь пациента</em></h2></div><p>Мы стремимся сделать путь пациента спокойным и понятным: объясняем порядок приёма, помогаем выбрать направление, заранее предупреждаем о подготовке и сопровождаем на этапах записи.</p></div>
          <div className="process-grid">{a.principles.map((p, i) => <article key={p.title}><b>0{i + 1}</b><h3>{p.title}</h3><p>{p.text}</p></article>)}</div>
        </div>
      </section>

      <section className="inner-section">
        <div className="container">
          <div className="section-heading"><div><Eyebrow>Направления</Eyebrow><h2>Многопрофильная<br /><em>клиника</em></h2></div><p>В клинике представлены консультации специалистов, диагностические исследования, лабораторная диагностика и процедуры.</p></div>
          <div className="directions-grid">
            {directions(c).map(d => <Link key={d.slug} className="direction-card" href={serviceUrl(d)}><DirectionIcon name={d.icon} /><strong>{d.name}</strong><small>{d.short}</small><i>↗</i></Link>)}
          </div>
        </div>
      </section>

      <section className="inner-section pale">
        <div className="container two-col">
          <div><Eyebrow>Структура</Eyebrow><h2>Отделения<br /><em>клиники</em></h2><p className="copy-muted">Все клинические службы расположены в одном здании — консультации, лаборатория, диагностика, эндоскопия, операционный блок и стационар.</p></div>
          <ul className="symptom-list dept-list">{a.departments.map((d, i) => <li key={d.name}><b>{String(i + 1).padStart(2, '0')}</b><span>{d.name}<small>{d.head}</small></span></li>)}</ul>
        </div>
      </section>

      <section className="inner-section doctors-page-section">
        <div className="container">
          <div className="section-heading"><div><Eyebrow>Наши специалисты</Eyebrow><h2>Команда<br /><em>клиники</em></h2></div><p>Команда клиники ОрКли объединяет врачей и медицинских специалистов, которые помогают пациенту пройти путь от первичной консультации до диагностики и дальнейших рекомендаций.</p></div>
          <div className="doctors-grid">{team.map(d => <DoctorCard key={d.slug} d={d} c={c} />)}</div>
          <p className="teaser-more"><Link className="text-button" href="/doctors/">Все специалисты <span>→</span></Link></p>
        </div>
      </section>

      <section className="safety section">
        <div className="container safety-layout">
          <div><Eyebrow>Документы</Eyebrow><h2>Лицензии<br /><em>и правовая информация</em></h2></div>
          <div className="safety-copy">
            <p>В этом разделе размещаются лицензии, правовая информация, политика обработки персональных данных и другие документы.</p>
            <div className="safety-links">{docs.map(d => <Link key={d.slug} href={`/documents/${d.slug}/`}>{d.title} <span>→</span></Link>)}</div>
          </div>
        </div>
      </section>

      <AppointmentBand c={c} eyebrow="Запись" title={<>Поможем выбрать<br /><em>направление</em></>} form="О клинике — запись" />
    </>
  );
}
