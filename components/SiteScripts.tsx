'use client';

import { useEffect } from 'react';
import { goal } from './LeadForm';

/** Цели Яндекс Метрики: клики по телефону, маршруту, услугам, мессенджерам (элементы с data-goal). */
export function SiteScripts() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-goal], a[href^="tel:"], a[href*="/services/"]');
      if (!el) return;
      if (el.dataset.goal) goal(el.dataset.goal);
      else if (el.getAttribute('href')?.startsWith('tel:')) goal('phone_click');
      else goal('service_click');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
