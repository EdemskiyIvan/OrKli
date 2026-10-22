import type { Metadata } from 'next';
import { getContent } from '@/lib/store';
import { visible } from '@/lib/site';
import { InnerHero, Eyebrow, PromoCard, AppointmentBand } from '@/components/Blocks';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'promo')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/promo/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function PromoPage() {
  const c = await getContent();
  const promos = visible(c.promos);
  return (
    <>
      <InnerHero c={c} crumbs={[['Акции', '/promo/']]} eyebrow="Акции и предложения" title={<>Специальные предложения<br /><em>клиники ОрКли</em></>}
        lead="Комплексные программы и выгодные условия на консультации и диагностику. Актуальные предложения всегда собраны на этой странице." />
      <section className="inner-section">
        <div className="container">
          <div className="section-heading"><div><Eyebrow>Сейчас действуют</Eyebrow><h2>Выберите программу,<br /><em>которая подходит вам</em></h2></div><p>Условия и стоимость программ уточняйте у администратора при записи — он подберёт удобное время и расскажет о подготовке.</p></div>
          <div className="promo-grid">{promos.map(p => <PromoCard key={p.slug} p={p} />)}</div>
        </div>
      </section>
      <section className="inner-section pale">
        <div className="container">
          <Eyebrow>Как получить предложение</Eyebrow>
          <div className="process-grid">
            <article><b>01</b><h3>Выберите программу</h3><p>Откройте страницу акции и ознакомьтесь с составом и условиями.</p></article>
            <article><b>02</b><h3>Оставьте заявку</h3><p>Заполните форму или позвоните по телефону клиники.</p></article>
            <article><b>03</b><h3>Подтвердите запись</h3><p>Администратор уточнит детали, стоимость и время визита.</p></article>
            <article><b>04</b><h3>Приходите на приём</h3><p>Назовите название программы на ресепшене.</p></article>
          </div>
          <p className="legal-note">{c.settings.disclaimer} {c.settings.footerNote}</p>
        </div>
      </section>
      <AppointmentBand c={c} eyebrow="Запись" title={<>Хотите воспользоваться<br /><em>предложением?</em></>} form="Акции — общая форма" />
    </>
  );
}
