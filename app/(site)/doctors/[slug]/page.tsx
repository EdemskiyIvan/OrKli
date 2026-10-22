import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/store';
import { serviceUrl, visible } from '@/lib/site';
import { seed } from '@/lib/seed';
import { InnerHero, Eyebrow, Md, DoctorCard, AppointmentBand } from '@/components/Blocks';
import { JsonLd, physicianLd } from '@/components/JsonLd';

export const dynamicParams = true;
export function generateStaticParams() {
  return seed.doctors.filter(d => !d.hidden).map(d => ({ slug: d.slug }));
}

async function find(slug: string) {
  const c = await getContent();
  return { c, d: c.doctors.find(x => x.slug === slug && !x.hidden) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { d } = await find((await params).slug);
  if (!d) return {};
  const title = d.seo.title || `${d.name} — ${d.position.toLowerCase()} | клиника ОрКли, Санкт-Петербург`;
  const description = d.seo.description || `${d.name}, ${d.position.toLowerCase()}${d.degree ? ', ' + d.degree.toLowerCase() : ''}. Запись на приём в клинику ОрКли на Васильевском острове.`;
  return { title: { absolute: title }, description, alternates: { canonical: `/doctors/${d.slug}/` }, openGraph: { title, description, images: d.photo ? [d.photo] : undefined, type: 'profile' } };
}

export default async function DoctorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { c, d } = await find((await params).slug);
  if (!d) notFound();
  const svc = c.services.filter(s => d.services.includes(s.slug) && !s.hidden);
  const book = svc.find(s => !s.parent)?.name || '';
  const colleagues = visible(c.doctors).filter(x => x.slug !== d.slug && x.group === d.group && x.services.some(s => d.services.includes(s))).slice(0, 3);
  return (
    <>
      {d.group === 'doctor' && <JsonLd data={physicianLd(c, d)} />}
      <InnerHero c={c} crumbs={[['Врачи', '/doctors/'], [d.name, `/doctors/${d.slug}/`]]} eyebrow={d.position} title={d.name} lead={d.degree}>
        {d.group === 'doctor' && <button className="button js-appointment" type="button" data-service={book}>Записаться на приём <span>↗</span></button>}
      </InnerHero>
      <section className="inner-section">
        <div className="container doctor-profile">
          <div className="doctor-profile-photo">{d.photo && <Image src={d.photo} alt={`${d.name} — ${d.position}`} width={800} height={1000} priority sizes="(max-width: 760px) 100vw, 420px" />}</div>
          <div>
            <Eyebrow>О специалисте</Eyebrow>
            <Md className="article-body" text={d.bio} />
            <dl className="doctor-facts">
              <div><dt>Должность</dt><dd>{d.position}</dd></div>
              {d.degree && <div><dt>Учёная степень</dt><dd>{d.degree}</dd></div>}
              {d.experience && <div><dt>Стаж</dt><dd>{d.experience}</dd></div>}
              {d.education && <div><dt>Образование</dt><dd><Md text={d.education} /></dd></div>}
              {d.schedule && <div><dt>Расписание</dt><dd>{d.schedule}</dd></div>}
            </dl>
            {svc.length > 0 && <><h2 className="doctor-sub">Направления приёма</h2><div className="inner-list">{svc.map(s => <Link key={s.slug} href={serviceUrl(s)}>{s.name}</Link>)}</div></>}
          </div>
        </div>
      </section>
      {colleagues.length > 0 && (
        <section className="inner-section pale">
          <div className="container">
            <div className="section-heading"><div><Eyebrow>Коллеги</Eyebrow><h2>Другие специалисты<br /><em>направления</em></h2></div><Link className="text-button" href="/doctors/">Все врачи <span>→</span></Link></div>
            <div className="doctors-grid">{colleagues.map(x => <DoctorCard key={x.slug} d={x} c={c} />)}</div>
          </div>
        </section>
      )}
      <AppointmentBand c={c} title={<>Запишитесь<br /><em>на приём</em></>} form={`Врач: ${d.name}`} defaultService={book} />
    </>
  );
}
