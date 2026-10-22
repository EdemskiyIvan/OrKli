import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="inner-hero">
      <div className="container">
        <p className="eyebrow"><span></span>Ошибка 404</p>
        <h1>Страница<br /><em>не найдена</em></h1>
        <p>Возможно, ссылка устарела. Перейдите в каталог услуг или позвоните нам — поможем найти нужную информацию.</p>
        <div className="service-hero-actions"><Link className="button" href="/services/">Каталог услуг <span>→</span></Link><Link className="text-button light-text" href="/">На главную <span>→</span></Link></div>
      </div>
    </section>
  );
}
