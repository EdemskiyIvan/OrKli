import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'orkli_cms';
const secret = () => process.env.CMS_SECRET || 'dev-secret-change-me';
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('hex');

/** admin — полный доступ; leads — только раздел «Заявки» (вторая учётка для администраторов). */
export type Role = 'admin' | 'leads';

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(login: string, password: string): Role | null {
  const L = process.env.CMS_LOGIN || 'admin';
  const P = process.env.CMS_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'admin');
  if (P && same(`${login}:${password}`, `${L}:${P}`)) return 'admin';
  const LL = process.env.CMS_LEADS_LOGIN || 'zayavki';
  const LP = process.env.CMS_LEADS_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'zayavki');
  if (LP && same(`${login}:${password}`, `${LL}:${LP}`)) return 'leads';
  return null;
}

export async function startSession(role: Role) {
  const exp = String(Date.now() + 14 * 864e5);
  const v = `${exp}.${role}`;
  (await cookies()).set(COOKIE, `${v}.${sign(v)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 14 * 86400 });
}

export async function endSession() { (await cookies()).delete(COOKIE); }

export async function getRole(): Promise<Role | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [exp, role, sig] = v.split('.');
  if (!sig || sig !== sign(`${exp}.${role}`) || Number(exp) <= Date.now()) return null;
  return role === 'admin' || role === 'leads' ? role : null;
}

export async function isAuthed() { return (await getRole()) === 'admin'; }

/** По умолчанию пускает только администратора; requireAuth('leads') — и учётку заявок. */
export async function requireAuth(min: Role = 'admin'): Promise<Role> {
  const role = await getRole();
  if (!role) redirect('/admin/login/');
  if (min === 'admin' && role !== 'admin') redirect('/admin/leads/');
  return role;
}
