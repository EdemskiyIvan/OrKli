import Link from 'next/link';
import { getContent } from '@/lib/store';
import { Header } from '@/components/Header';
import { servicesMenu } from '@/lib/site';
import { Footer } from '@/components/Footer';

export default async function NotFound() {
  const c = await getContent();
  return (
    <>
      <Header phone={c.settings.phone} menu={servicesMenu(c)} />
      <main id="content">
        <section className="inner-hero">
          <div className="container">
            <p className="eyebrow"><span></span>Ошибка 404</p>
            <h1>Страница<br /><em>не найдена</em></h1>
            <p>Возможно, ссылка устарела. Перейдите в каталог услуг или позвоните нам — поможем найти нужную информацию.</p>
            <div className="service-hero-actions"><Link className="button" href="/services/">Каталог услуг <span>→</span></Link><Link className="text-button light-text" href="/">На главную <span>→</span></Link></div>
          </div>
        </section>
      </main>
      <Footer content={c} />
    </>
  );
}
