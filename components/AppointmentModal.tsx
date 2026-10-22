'use client';

import { useEffect, useState } from 'react';
import { LeadForm, goal } from './LeadForm';

/** Модальное окно записи. Открывается любой кнопкой .js-appointment или ссылкой на #appointment. */
export function AppointmentModal({ services, captchaKey }: { services: { slug: string; name: string }[]; captchaKey: string }) {
  const [open, setOpen] = useState(false);
  const [service, setService] = useState('');

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('.js-appointment, a[href="#appointment"]');
      if (!t) return;
      e.preventDefault();
      setService(t.dataset.service || '');
      setOpen(true);
      goal('appointment_open');
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => { document.body.classList.toggle('no-scroll', open); }, [open]);

  return (
    <div className={`modal${open ? ' is-open' : ''}`} id="appointment" aria-hidden={!open} role="dialog" aria-modal="true" aria-labelledby="modal-title"
      onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="modal-card">
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={() => setOpen(false)}>×</button>
        <p className="eyebrow"><span></span>Запись на приём</p>
        <h2 id="modal-title">Оставьте контакты</h2>
        {open && <LeadForm key={service} variant="modal" form="Модальное окно «Записаться»" services={services} defaultService={service} withQuestion={false} captchaKey={captchaKey} />}
      </div>
    </div>
  );
}
