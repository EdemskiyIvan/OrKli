import type { Metadata } from 'next';
import { getContent } from '@/lib/store';
import { directions, visible } from '@/lib/site';
import { InnerHero, Eyebrow, DoctorCard, AppointmentBand } from '@/components/Blocks';
import { DoctorFilter } from '@/components/DoctorFilter';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'doctors')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/doctors/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function DoctorsPage() {
  const c = await getContent();
  const all = visible(c.doctors).sort((a, b) => a.order - b.order);
  const doctors = all.filter(d => d.group === 'doctor');
  const staff = all.filter(d => d.group === 'staff');
  const used = directions(c).filter(s => doctors.some(d => d.services.includes(s.slug)));
  return (
    <>
      <InnerHero c={c} crumbs={[['Врачи', '/doctors/']]} eyebrow="Специалисты" title={<>Врачи и специалисты<br /><em>клиники ОрКли</em></>}
        lead="Команда клиники объединяет врачей и медицинских специалистов, которые помогают пациенту пройти путь от первичной консультации до диагностики и дальнейших рекомендаций.">
        <button className="button js-appointment" type="button">Записаться к специалисту <span>↗</span></button>
      </InnerHero>
      <section className="inner-section doctors-page-section">
        <div className="container">
          <div className="section-heading">
            <div><Eyebrow>Команда клиники</Eyebrow><h2>Выберите специалиста<br /><em>по направлению</em></h2></div>
            <p>Если вы не уверены, к кому обратиться, оставьте заявку. Администратор уточнит запрос и поможет выбрать подходящее направление.</p>
          </div>
          <DoctorFilter categories={used.map(s => ({ slug: s.slug, name: s.name }))} />
          <div className="doctors-grid" data-doctors>
            {doctors.map(d => <div key={d.slug} className="doctor-cell" data-services={d.services.join(' ')}><DoctorCard d={d} c={c} /></div>)}
          </div>
        </div>
      </section>
      {staff.length > 0 && (
        <section className="inner-section pale">
          <div className="container">
            <div className="section-heading"><div><Eyebrow>Администрация и персонал</Eyebrow><h2>Помогаем<br /><em>с записью и визитом</em></h2></div><p>Менеджеры клиники подскажут, к какому врачу записаться, расскажут о подготовке и стоимости услуг.</p></div>
            <div className="doctors-grid staff-grid">{staff.map(d => <DoctorCard key={d.slug} d={d} c={c} />)}</div>
          </div>
        </section>
      )}
      <AppointmentBand c={c} eyebrow="Запись" title={<>Выберите врача<br /><em>или услугу</em></>} form="Врачи — запись" />
    </>
  );
}
