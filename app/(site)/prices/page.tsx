import type { Metadata } from 'next';
import { getContent } from '@/lib/store';
import { formatDate, rub } from '@/lib/site';
import { InnerHero, Eyebrow, AppointmentBand } from '@/components/Blocks';
import { PriceSearch } from '@/components/PriceSearch';
import type { PriceSection } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'prices')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/prices/' }, openGraph: { title: p.title, description: p.description } };
}

/** Группирует разделы прейскуранта по верхнему уровню (1, 2, 3 …). */
function groups(sections: PriceSection[]) {
  const out: { top: PriceSection; subs: PriceSection[] }[] = [];
  for (const s of sections) {
    if (!s.num.includes('.')) out.push({ top: s, subs: [] });
    else out[out.length - 1]?.subs.push(s);
  }
  return out;
}

const Rows = ({ s }: { s: PriceSection }) => (
  <table className="price-table">
    <tbody>{s.items.map(i => <tr key={i.code} data-q={`${i.name} ${i.code}`.toLowerCase()}><td className="pc">{i.code}</td><td>{i.name}</td><td className="pp">{rub(i.price)}</td></tr>)}</tbody>
  </table>
);

export default async function PricesPage() {
  const c = await getContent();
  const p = c.prices;
  const total = p.sections.reduce((n, s) => n + s.items.length, 0);
  return (
    <>
      <InnerHero c={c} crumbs={[['Цены', '/prices/']]} eyebrow="Цены" title={<>Стоимость<br /><em>медицинских услуг</em></>}
        lead={`Прейскурант клиники ОрКли: ${total} позиций. Цены обновлены ${formatDate(p.updated)}.`}>
        <button className="button js-appointment" type="button">Уточнить стоимость <span>↗</span></button>
      </InnerHero>
      <section className="inner-section">
        <div className="container">
          <div className="section-heading">
            <div><Eyebrow>Прейскурант</Eyebrow><h2>Найдите услугу<br /><em>и её стоимость</em></h2></div>
            <p>{p.note}</p>
          </div>
          <PriceSearch />
          <div className="price-groups" data-prices>
            {groups(p.sections).map(({ top, subs }) => (
              <details key={top.num} className="price-group" data-group>
                <summary><span>{top.num}</span>{top.title}<i aria-hidden="true">+</i></summary>
                {top.items.length > 0 && <Rows s={top} />}
                {subs.map(s => s.items.length > 0 && (
                  <div key={s.num} className="price-sub" data-sub><h3>{s.num}. {s.title}</h3><Rows s={s} /></div>
                ))}
              </details>
            ))}
          </div>
          {p.pdf && <p className="teaser-more"><a className="text-button" href={p.pdf} target="_blank" rel="noreferrer">Скачать прейскурант (PDF) <span>↓</span></a></p>}
          <p className="legal-note">Информируем о возможности получения медицинской помощи в рамках программы государственных гарантий бесплатного оказания гражданам медицинской помощи в государственных учреждениях здравоохранения. {c.settings.disclaimer}</p>
        </div>
      </section>
      <AppointmentBand c={c} eyebrow="Запись" title={<>Уточним стоимость<br /><em>и подберём время</em></>} form="Цены — уточнить стоимость" />
    </>
  );
}
