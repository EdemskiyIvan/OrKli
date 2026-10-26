'use server';

import { redirect } from 'next/navigation';
import { checkPassword, startSession, endSession, requireAuth } from '@/lib/auth';
import { getContentFresh, saveContent, updateLead, deleteLead } from '@/lib/store';
import { seed } from '@/lib/seed';
import type { Content, Lead } from '@/lib/types';

export async function login(_: { error: string }, fd: FormData) {
  const role = checkPassword(String(fd.get('login') || ''), String(fd.get('password') || ''));
  if (!role) return { error: 'Неверный логин или пароль' };
  await startSession(role);
  redirect(role === 'admin' ? '/admin/' : '/admin/leads/');
}

export async function logout() {
  await endSession();
  redirect('/admin/login/');
}

type Key = keyof Content;
const KEYS: Key[] = ['settings', 'home', 'about', 'services', 'doctors', 'prices', 'promos', 'articles', 'documents', 'pages'];

/** Сохраняет один раздел контента целиком. Проверяет уникальность slug в коллекциях. */
export async function saveSection(key: Key, value: unknown): Promise<{ ok: boolean; error?: string; savedAt?: string }> {
  await requireAuth();
  if (!KEYS.includes(key)) return { ok: false, error: 'Неизвестный раздел' };
  if (Array.isArray(value)) {
    const slugs = value.map((x: { slug?: string; parent?: string }) => `${x.parent || ''}/${x.slug || ''}`);
    const bad = value.find((x: { slug?: string }) => !x.slug || !/^[a-z0-9-]+$/.test(x.slug));
    if (bad) return { ok: false, error: `Адрес (slug) «${(bad as { slug?: string }).slug || ''}» должен состоять из латиницы, цифр и дефисов` };
    const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
    if (dup) return { ok: false, error: `Адрес «${dup.split('/').pop()}» используется дважды` };
  }
  try {
    const c = await getContentFresh();
    await saveContent({ ...c, [key]: value } as Content);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return { ok: false, error: `Не удалось сохранить: ${(e as Error).message}` };
  }
}

export async function resetSection(key: Key) {
  await requireAuth();
  const c = await getContentFresh();
  await saveContent({ ...c, [key]: seed[key] } as Content);
  return { ok: true };
}

export async function setLeadStatus(id: string, status: Lead['status']) {
  await requireAuth('leads');
  await updateLead(id, status);
}

export async function removeLead(id: string) {
  await requireAuth('leads');
  await deleteLead(id);
}
