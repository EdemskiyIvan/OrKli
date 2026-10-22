import type { Metadata } from 'next';
import Script from 'next/script';
import { getContent } from '@/lib/store';
import { Header } from '@/components/Header';
import { servicesMenu } from '@/lib/site';
import { Footer } from '@/components/Footer';
import { AppointmentModal } from '@/components/AppointmentModal';
import { SiteScripts } from '@/components/SiteScripts';
import { JsonLd, clinicLd } from '@/components/JsonLd';
import { directions, telHref } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    metadataBase: new URL(settings.siteUrl),
    robots: settings.indexing ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { siteName: 'Клиника ОрКли', locale: 'ru_RU', type: 'website', images: ['/img/clinic/01.webp'] },
    formatDetection: { telephone: false },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const s = c.settings;
  const dirs = directions(c).map(d => ({ slug: d.slug, name: d.name }));
  return (
    <>
      <a className="skip-link" href="#content">Перейти к содержанию</a>
      <Header phone={s.phone} menu={servicesMenu(c)} />
      <main id="content">{children}</main>
      <Footer content={c} />
      <nav className="mobile-cta" aria-label="Быстрые действия">
        <a href={telHref(s.phone)} data-goal="phone_click"><svg className="cta-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.3v3.3a2.2 2.2 0 0 1-2.4 2.2 18.5 18.5 0 0 1-8.1-2.9 18.1 18.1 0 0 1-5.6-5.6A18.5 18.5 0 0 1 2 4.2 2.2 2.2 0 0 1 4.2 1.8h3.3a2.2 2.2 0 0 1 2.2 1.9c.1 1 .4 1.9.7 2.8a2.2 2.2 0 0 1-.5 2.3L8.5 10.2a14.7 14.7 0 0 0 5.3 5.3l1.4-1.4a2.2 2.2 0 0 1 2.3-.5c.9.4 1.8.6 2.8.7a2.2 2.2 0 0 1 1.9 2.2Z" /></svg>Позвонить</a>
        <button className="js-appointment" type="button"><span aria-hidden="true">＋</span>Записаться</button>
        <a href="/services/"><span aria-hidden="true">☰</span>Услуги</a>
        <a href={s.yandexMapUrl} target="_blank" rel="noreferrer" data-goal="map_click"><span aria-hidden="true">↗</span>Маршрут</a>
      </nav>
      <AppointmentModal services={dirs} captchaKey={s.smartCaptchaKey} />
      <SiteScripts />
      <JsonLd data={clinicLd(c)} />
      {s.metrikaId && (
        <Script id="metrika" strategy="afterInteractive">{`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${Number(s.metrikaId)},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});window.__ym=${Number(s.metrikaId)};`}</Script>
      )}
    </>
  );
}
