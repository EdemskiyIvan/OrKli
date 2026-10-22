import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent } from '@/lib/store';
import { directions, childrenOf, priceFrom, priceIndex, offerPrice, rub, serviceUrl, visible } from '@/lib/site';
import { InnerHero, Eyebrow, AppointmentBand } from '@/components/Blocks';
import { DirectionIcon } from '@/components/icons';
import { ServiceExplorer, type ExplorerItem } from '@/components/ServiceExplorer';

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getContent()).pages.find(x => x.key === 'services')!;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: '/services/' }, openGraph: { title: p.title, description: p.description } };
}

export default async function ServicesPage() {
  const c = await getContent();
  const idx = priceIndex(c);
  const dirs = directions(c);
  const diag = visible(c.services).filter(s => s.kind === 'diagnostics').sort((a, b) => a.order - b.order);

  const items: ExplorerItem[] = [];
  const seen = new Set<string>();
  for (const s of visible(c.services)) {
    const parent = s.parent ? c.services.find(p => p.slug === s.parent) : s;
    const category = parent?.name || s.name;
    const add = (name: string, price: number | null) => {
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push({ name, href: serviceUrl(s), category, price: price ? rub(price) : '', keywords: s.keywords || '' });
    };
    add(s.name, priceFrom(s, idx));
    s.offers.forEach(o => add(o.name, offerPrice(o, idx)));
  }

  return (
    <>
      <InnerHero c={c} className="catalog-hero" crumbs={[['Услуги', '/services/']]} eyebrow="Каталог" title={<>Услуги клиники<br /><em>ОрКли</em></>}
        lead="Консультации врачей, диагностика, процедуры и медицинское сопровождение по основным направлениям.">
        <div className="catalog-hero-actions">
          <a className="button" href="#all-services">Найти услугу <span aria-hidden="true">↓</span></a>
          <button className="text-button js-appointment" type="button">Записаться на приём <span aria-hidden="true">→</span></button>
        </div>
        <nav className="quick-cats" aria-label="Быстрый переход к направлениям">
          {dirs.map(d => <Link key={d.slug} href={serviceUrl(d)}>{d.name}</Link>)}
        </nav>
      </InnerHero>

      <section className="inner-section">
        <div className="container">
          <div className="section-heading">
            <div><Eyebrow>Направления</Eyebrow><h2>Выберите<br /><em>направление</em></h2></div>
            <p>Выберите направление, чтобы узнать подробнее о приёме, обследовании и записи.</p>
          </div>
          <div className="catalog-grid">
            {dirs.map(d => {
              const from = priceFrom(d, idx);
              const kids = childrenOf(c, d.slug);
              return (
                <article key={d.slug} className="catalog-card with-icon">
                  <DirectionIcon name={d.icon} />
                  <h3><Link className="stretched" href={serviceUrl(d)}>{d.name}</Link></h3>
                  <p>{d.short}</p>
                  {kids.length > 0 && <p className="catalog-kids">{kids.map(k => <Link key={k.slug} href={serviceUrl(k)}>{k.name}</Link>)}</p>}
                  <b>{from ? `от ${rub(from)} · ` : ''}Подробнее →</b>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="inner-section pale" id="all-services">
        <div className="container">
          <div className="section-heading">
            <div><Eyebrow>Все услуги</Eyebrow><h2>Полный перечень<br /><em>услуг и цен</em></h2></div>
            <p>Если вы не нашли нужную услугу, оставьте заявку или позвоните администратору — мы подскажем подходящее направление. Полный прейскурант — на странице <Link href="/prices/">«Цены»</Link>.</p>
          </div>
          <ServiceExplorer items={items} categories={dirs.map(d => d.name)} />
        </div>
      </section>

      <section className="inner-section" id="diagnostics">
        <div className="container">
          <div className="section-heading">
            <div><Eyebrow>Диагностика</Eyebrow><h2>Исследования<br /><em>в одном месте</em></h2></div>
            <p>В клинике доступны лабораторные, ультразвуковые, эндоскопические и функциональные исследования.</p>
          </div>
          <div className="diag-cards">
            {diag.map(d => (
              <article key={d.slug} className="diag-card">
                <h3><Link href={serviceUrl(d)}>{d.name}</Link></h3>
                <p>{d.short}</p>
                <ul>{d.offers.slice(0, 3).map(o => <li key={o.name}><span>{o.name}</span><b>{rub(offerPrice(o, idx))}</b></li>)}</ul>
                <p className="diag-prep"><b>Подготовка.</b> {d.prep.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')}</p>
                <div className="diag-actions">
                  <Link className="text-button" href={serviceUrl(d)}>Подробнее <span>→</span></Link>
                  <button className="link-button js-appointment" type="button" data-service={(d.parent ? c.services.find(p => p.slug === d.parent)?.name : d.name) || ''}>Записаться <span>→</span></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AppointmentBand c={c} compact eyebrow="Помощь с выбором" title={<>Не уверены,<br /><em>к кому обратиться?</em></>} form="Услуги — помощь с выбором" />
    </>
  );
}
