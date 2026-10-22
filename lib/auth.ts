import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'orkli_cms';
const secret = () => process.env.CMS_SECRET || 'dev-secret-change-me';
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('hex');

export function checkPassword(login: string, password: string) {
  const L = process.env.CMS_LOGIN || 'admin';
  const P = process.env.CMS_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'admin');
  if (!P) return false;
  const a = Buffer.from(`${login}:${password}`), b = Buffer.from(`${L}:${P}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession() {
  const exp = String(Date.now() + 14 * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 14 * 86400 });
}

export async function endSession() { (await cookies()).delete(COOKIE); }

export async function isAuthed() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split('.');
  return !!sig && sig === sign(exp) && Number(exp) > Date.now();
}

export async function requireAuth() { if (!(await isAuthed())) redirect('/admin/login/'); }
