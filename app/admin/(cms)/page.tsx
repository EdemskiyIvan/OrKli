import Link from 'next/link';
import { getContentFresh, listLeads } from '@/lib/store';
import { audit } from '@/lib/seo-audit';
import { visible } from '@/lib/site';
import { requireAuth } from '@/lib/auth';

export default async function Dashboard() {
  await requireAuth();
  const [c, leads] = await Promise.all([getContentFresh(), listLeads()]);
  const issues = audit(c);
  const fresh = leads.filter(l => l.status === 'new');
  const cards: [string, string, number | string][] = [
    ['leads', 'Новых заявок', fresh.length],
    ['services', 'Страниц услуг', visible(c.services).length],
    ['doctors', 'Врачей на сайте', visible(c.doctors).length],
    ['prices', 'Позиций в прайсе', c.prices.sections.reduce((n, s) => n + s.items.length, 0)],
    ['articles', 'Статей', visible(c.articles).length],
    ['seo', 'SEO-замечаний', issues.filter(i => i.level !== 'info').length],
  ];
  return (
    <div className="cms-page">
      <h1>Обзор</h1>
      <div className="cms-stats">{cards.map(([k, l, n]) => <Link key={k} href={`/admin/${k}/`} className="cms-card"><b>{n}</b><span>{l}</span></Link>)}</div>
      <section className="cms-card">
        <h2>Последние заявки</h2>
        {fresh.slice(0, 5).map(l => <p key={l.id}><b>{l.name}</b> · {l.phone} · {l.service || l.form} · <small>{new Date(l.createdAt).toLocaleString('ru-RU')}</small></p>)}
        {!fresh.length && <p className="cms-hint">Новых заявок нет.</p>}
        <Link className="cms-btn" href="/admin/leads/">Все заявки</Link>
      </section>
      <section className="cms-card">
        <h2>Как пользоваться</h2>
        <ul className="cms-help">
          <li><b>Услуги</b> — тексты, цены, FAQ и SEO каждой страницы направления. Цены привязываются к кодам прейскуранта и обновляются автоматически.</li>
          <li><b>Врачи</b> — фото, должность, стаж, расписание и привязка к услугам: врач появится на страницах выбранных услуг.</li>
          <li><b>Цены</b> — полный прейскурант с поиском и импортом из CSV.</li>
          <li><b>SEO страниц</b> и поле «SEO» в каждой записи — title и description с подсказками длины и превью в поиске.</li>
          <li><b>SEO-проверка</b> — список того, что стоит доработать: длина мета-тегов, дубли, объём текстов, врачи без данных.</li>
          <li><b>Настройки</b> — контакты, график, домен, индексация, Яндекс Метрика, капча и уведомления о заявках (Telegram, MAX, e-mail).</li>
          <li>После сохранения сайт обновляется в течение минуты. Тексты: абзац — пустая строка, «## » — подзаголовок, «- » — список, **жирный**.</li>
        </ul>
      </section>
    </div>
  );
}
